import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ChatService } from './chat.service';

// We use an in-memory map to track presence: userId -> socketId
// For scaling horizontally in the future, we would use Redis (RedisAdapter)
const connectedUsers = new Map<number, string>();

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3000'],
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger = new Logger('ChatGateway');

  constructor(
    private jwtService: JwtService,
    private chatService: ChatService,
  ) {}

  async handleConnection(client: Socket) {
    try {
      // Extract token from handshake auth or query
      const token = client.handshake.auth.token || client.handshake.headers.authorization?.split(' ')[1];
      if (!token) {
        client.disconnect();
        return;
      }

      const decoded = this.jwtService.verify(token);
      const userId = decoded.sub;

      connectedUsers.set(userId, client.id);
      client.data.userId = userId;

      this.logger.log(`Client connected: ${client.id} (UserId: ${userId})`);
      
      // Broadcast to everyone that this user is online
      this.server.emit('user-status', { userId, status: 'online' });
    } catch (err) {
      this.logger.error('Authentication error', err.message);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    if (userId) {
      connectedUsers.delete(userId);
      this.logger.log(`Client disconnected: ${client.id} (UserId: ${userId})`);
      this.server.emit('user-status', { userId, status: 'offline' });
    }
  }

  // --- TEXT CHAT ---
  @SubscribeMessage('send-message')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { receiverId: number; content: string },
  ) {
    const senderId = client.data.userId;
    const message = await this.chatService.saveMessage(senderId, payload.receiverId, payload.content);

    const receiverSocketId = connectedUsers.get(payload.receiverId);
    if (receiverSocketId) {
      this.server.to(receiverSocketId).emit('receive-message', message);
    }
    
    // Ack back to sender
    return message;
  }

  // --- WEBRTC SIGNALING & CALL STATE MACHINE ---
  @SubscribeMessage('call-offer')
  async handleCallOffer(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { receiverId: number; offer: any },
  ) {
    const callerId = client.data.userId;
    
    // 1. Check if receiver is online
    const receiverSocketId = connectedUsers.get(payload.receiverId);
    if (!receiverSocketId) {
      // User is offline, we could send push notification here.
      // For now, return an error event.
      client.emit('call-error', { message: 'User is offline' });
      return;
    }

    // 2. State Machine: INITIATING -> RINGING
    const call = await this.chatService.initiateCall(callerId, payload.receiverId);
    await this.chatService.updateCallStatus(call.id, 'RINGING');

    // 3. Send offer to receiver
    this.server.to(receiverSocketId).emit('incoming-call', {
      callId: call.id,
      callerId,
      offer: payload.offer,
    });
  }

  @SubscribeMessage('call-answer')
  async handleCallAnswer(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { callId: number; callerId: number; answer: any },
  ) {
    const receiverId = client.data.userId;
    
    // Update state to CONNECTED
    await this.chatService.setCallConnected(payload.callId);

    const callerSocketId = connectedUsers.get(payload.callerId);
    if (callerSocketId) {
      this.server.to(callerSocketId).emit('call-answered', {
        callId: payload.callId,
        answer: payload.answer,
      });
    }
  }

  @SubscribeMessage('ice-candidate')
  handleIceCandidate(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { targetId: number; candidate: any },
  ) {
    const targetSocketId = connectedUsers.get(payload.targetId);
    if (targetSocketId) {
      this.server.to(targetSocketId).emit('ice-candidate', {
        senderId: client.data.userId,
        candidate: payload.candidate,
      });
    }
  }

  @SubscribeMessage('call-reject')
  async handleCallReject(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { callId: number; callerId: number },
  ) {
    await this.chatService.updateCallStatus(payload.callId, 'REJECTED');
    
    const callerSocketId = connectedUsers.get(payload.callerId);
    if (callerSocketId) {
      this.server.to(callerSocketId).emit('call-rejected', { callId: payload.callId });
    }
  }

  @SubscribeMessage('call-end')
  async handleCallEnd(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { callId: number; targetId: number },
  ) {
    await this.chatService.updateCallStatus(payload.callId, 'ENDED');
    
    const targetSocketId = connectedUsers.get(payload.targetId);
    if (targetSocketId) {
      this.server.to(targetSocketId).emit('call-ended', { callId: payload.callId });
    }
  }
}
