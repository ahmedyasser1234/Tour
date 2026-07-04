import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';

@Injectable()
export class ChatService {
  private readonly logger = new Logger(ChatService.name);
  
  constructor(private prisma: PrismaService) {}

  async saveMessage(senderId: number, receiverId: number, content: string) {
    return this.prisma.chatMessage.create({
      data: {
        senderId,
        receiverId,
        content,
      },
      include: {
        sender: { select: { id: true, firstName: true, lastName: true } },
      }
    });
  }

  async initiateCall(callerId: number, receiverId: number) {
    return this.prisma.callLog.create({
      data: {
        callerId,
        receiverId,
        status: 'INITIATING',
      }
    });
  }

  async updateCallStatus(callId: number, status: string) {
    return this.prisma.callLog.update({
      where: { id: callId },
      data: {
        status,
        ...(status === 'ENDED' || status === 'MISSED' || status === 'REJECTED' || status === 'LOST' 
            ? { endedAt: new Date() } : {})
      }
    });
  }

  async setCallConnected(callId: number) {
    return this.prisma.callLog.update({
      where: { id: callId },
      data: {
        status: 'CONNECTED',
      }
    });
  }

  // Timeout Job: Find calls stuck in INITIATING or RINGING for more than 45 seconds and mark them MISSED
  @Cron(CronExpression.EVERY_10_SECONDS)
  async handleCallTimeouts() {
    const timeoutThreshold = new Date(Date.now() - 45000); // 45 seconds ago

    const stuckCalls = await this.prisma.callLog.findMany({
      where: {
        status: { in: ['INITIATING', 'RINGING'] },
        startedAt: { lt: timeoutThreshold }
      }
    });

    if (stuckCalls.length > 0) {
      for (const call of stuckCalls) {
        await this.prisma.callLog.update({
          where: { id: call.id },
          data: {
            status: 'MISSED',
            endedAt: new Date(),
          }
        });
        this.logger.log(`Call ${call.id} timed out and marked as MISSED.`);
        // We'd ideally emit an event back to the gateway here, but for now we just log it.
        // A more advanced pattern is using EventEmitter2.
      }
    }
  }
}
