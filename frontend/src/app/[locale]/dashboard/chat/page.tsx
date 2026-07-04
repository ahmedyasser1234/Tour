'use client';
import { useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { Phone, PhoneOff, Send, User as UserIcon, Check, CheckCheck } from 'lucide-react';
import { useTranslations } from 'next-intl';

export default function ChatPage() {
  const t = useTranslations('chat');
  const [socket, setSocket] = useState<Socket | null>(null);
  const [userId, setUserId] = useState<number | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [targetId, setTargetId] = useState<number | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  
  // Call states
  const [callStatus, setCallStatus] = useState<'IDLE' | 'CALLING' | 'RINGING' | 'CONNECTED'>('IDLE');
  const [incomingCall, setIncomingCall] = useState<any>(null);
  
  // WebRTC refs
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const peerConnection = useRef<RTCPeerConnection | null>(null);
  const localStream = useRef<MediaStream | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const init = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '';
      try {
        const res = await fetch(`${apiUrl}/users/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await res.json();
        setUserId(data.id);

        const usersRes = await fetch(`${apiUrl}/users`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (usersRes.ok) {
           const allUsers = await usersRes.json();
           setUsers(allUsers.filter((u: any) => u.id !== data.id));
        }

        const newSocket = io(apiUrl, {
          auth: { token }
        });

        newSocket.on('connect', () => console.log('Connected to Chat Server'));

        newSocket.on('receive-message', (msg) => {
          setMessages(prev => [...prev, msg]);
        });

        newSocket.on('incoming-call', async ({ callId, callerId, offer }) => {
          setIncomingCall({ callId, callerId, offer });
          setCallStatus('RINGING');
        });

        newSocket.on('call-answered', async ({ callId, answer }) => {
          setCallStatus('CONNECTED');
          if (peerConnection.current) {
            await peerConnection.current.setRemoteDescription(new RTCSessionDescription(answer));
          }
        });

        newSocket.on('ice-candidate', async ({ senderId, candidate }) => {
          if (peerConnection.current) {
            await peerConnection.current.addIceCandidate(new RTCIceCandidate(candidate));
          }
        });

        newSocket.on('call-ended', cleanupCall);
        newSocket.on('call-rejected', () => {
          cleanupCall();
          alert('Call rejected');
        });

        setSocket(newSocket);
      } catch (err) {
        console.error(err);
      }
    };

    init();
    return () => { socket?.disconnect(); };
  }, []);

  const initWebRTC = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    localStream.current = stream;
    if (localVideoRef.current) localVideoRef.current.srcObject = stream;

    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    stream.getTracks().forEach(track => pc.addTrack(track, stream));

    pc.onicecandidate = (event) => {
      if (event.candidate && socket) {
        socket.emit('ice-candidate', {
          targetId: incomingCall ? incomingCall.callerId : targetId,
          candidate: event.candidate
        });
      }
    };

    pc.ontrack = (event) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    peerConnection.current = pc;
    return pc;
  };

  const startCall = async () => {
    if (!socket || !targetId) return;
    setCallStatus('CALLING');
    const pc = await initWebRTC();
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.emit('call-offer', { receiverId: targetId, offer });
  };

  const answerCall = async () => {
    if (!socket || !incomingCall) return;
    const pc = await initWebRTC();
    await pc.setRemoteDescription(new RTCSessionDescription(incomingCall.offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit('call-answer', { callId: incomingCall.callId, callerId: incomingCall.callerId, answer });
    setCallStatus('CONNECTED');
  };

  const rejectCall = () => {
    if (socket && incomingCall) {
      socket.emit('call-reject', { callId: incomingCall.callId, callerId: incomingCall.callerId });
      cleanupCall();
    }
  };

  const endCall = () => {
    if (socket) {
      socket.emit('call-end', { 
        callId: incomingCall ? incomingCall.callId : null, 
        targetId: incomingCall ? incomingCall.callerId : targetId 
      });
      cleanupCall();
    }
  };

  const cleanupCall = () => {
    if (peerConnection.current) {
      peerConnection.current.close();
      peerConnection.current = null;
    }
    if (localStream.current) {
      localStream.current.getTracks().forEach(track => track.stop());
      localStream.current = null;
    }
    setCallStatus('IDLE');
    setIncomingCall(null);
  };

  const sendMessage = () => {
    if (!socket || !message.trim() || !targetId) return;
    // Optimistic UI update
    const tempMsg = {
      content: message,
      senderId: userId,
      receiverId: targetId,
      createdAt: new Date().toISOString(),
      isPending: true
    };
    setMessages(prev => [...prev, tempMsg]);
    
    socket.emit('send-message', { receiverId: targetId, content: message }, (res: any) => {
      setMessages(prev => prev.map(m => m === tempMsg ? res : m));
    });
    setMessage('');
  };

  const activeContact = users.find(u => u.id === targetId) || (incomingCall ? users.find(u => u.id === incomingCall.callerId) : null);

  return (
    <div className="h-[calc(100vh-80px)] max-h-[800px] flex rounded-2xl overflow-hidden shadow-2xl bg-white border border-gray-100 mx-auto max-w-6xl relative">
      
      {/* Sidebar: Contacts List */}
      <div className="w-80 bg-gray-50 border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200 bg-white">
          <h2 className="text-xl font-bold text-gray-800">{t('messages')}</h2>
          <p className="text-sm text-gray-500">{t('selectUser')}</p>
        </div>
        <div className="flex-1 overflow-y-auto p-2">
          {users.map(user => (
            <div 
              key={user.id} 
              onClick={() => setTargetId(user.id)}
              className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors \${targetId === user.id ? 'bg-[#0B3D91] text-white shadow-md' : 'hover:bg-gray-100 text-gray-700'}`}
            >
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold \${targetId === user.id ? 'bg-white/20' : 'bg-blue-100 text-[#0B3D91]'}`}>
                {user.firstName[0]}{user.lastName[0]}
              </div>
              <div>
                <p className="font-semibold">{user.firstName} {user.lastName}</p>
                <p className={`text-xs \${targetId === user.id ? 'text-blue-100' : 'text-gray-500'}`}>{user.email}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative bg-[#f8f9fa]">
        
        {/* Chat Header */}
        {targetId ? (
          <div className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shadow-sm z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-[#0B3D91] flex items-center justify-center font-bold">
                {activeContact?.firstName[0]}{activeContact?.lastName[0]}
              </div>
              <div>
                <p className="font-bold text-gray-800">{activeContact?.firstName} {activeContact?.lastName}</p>
                <p className="text-xs text-green-600 font-medium">{t('online')}</p>
              </div>
            </div>
            <button 
              onClick={startCall}
              disabled={callStatus !== 'IDLE'}
              className="w-10 h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center hover:bg-green-200 transition-colors disabled:opacity-50"
            >
              <Phone size={20} />
            </button>
          </div>
        ) : (
          <div className="h-16 border-b border-gray-200 bg-white"></div>
        )}

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4 relative">
           {/* Background Pattern (Optional WhatsApp-like subtle background) */}
           <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
           
           {!targetId ? (
             <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
               <div className="w-24 h-24 rounded-full bg-gray-100 flex items-center justify-center mb-4">
                 <UserIcon size={40} className="text-gray-300" />
               </div>
               <p className="text-lg">{t('selectContact')}</p>
             </div>
           ) : (
             <>
               {messages.filter(m => (m.receiverId === targetId && m.senderId === userId) || (m.senderId === targetId && m.receiverId === userId)).map((msg, idx) => {
                 const isMe = msg.senderId === userId;
                 return (
                   <div key={idx} className={`flex \${isMe ? 'justify-end' : 'justify-start'}`}>
                     <div className={`max-w-[70%] rounded-2xl px-4 py-2 shadow-sm relative \${isMe ? 'bg-[#0B3D91] text-white rounded-br-none' : 'bg-white border border-gray-100 rounded-bl-none text-gray-800'}`}>
                       <p className="text-sm leading-relaxed">{msg.content}</p>
                       <div className={`flex items-center justify-end gap-1 mt-1 text-[10px] \${isMe ? 'text-blue-200' : 'text-gray-400'}`}>
                         {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                         {isMe && (msg.isPending ? <Check size={12} /> : <CheckCheck size={12} className="text-blue-300" />)}
                       </div>
                     </div>
                   </div>
                 );
               })}
               <div ref={messagesEndRef} />
             </>
           )}
        </div>

        {/* Chat Input */}
        {targetId && (
          <div className="p-4 bg-white border-t border-gray-200">
            <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-full border border-gray-200 focus-within:border-[#0B3D91] focus-within:ring-1 focus-within:ring-[#0B3D91] transition-all">
              <input 
                type="text" 
                value={message} 
                onChange={e => setMessage(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                className="flex-1 bg-transparent px-4 py-2 outline-none text-gray-700"
                placeholder={t('typeMessage')}
              />
              <button 
                onClick={sendMessage} 
                disabled={!message.trim()}
                className="w-10 h-10 rounded-full bg-[#0B3D91] text-white flex items-center justify-center hover:bg-blue-800 disabled:opacity-50 disabled:bg-gray-400 transition-colors"
              >
                <Send size={18} className="ml-1" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Voice Call Overlay / Modal */}
      {callStatus !== 'IDLE' && (
        <div className="absolute inset-0 bg-black/80 backdrop-blur-sm z-50 flex flex-col items-center justify-center text-white p-6">
          <audio ref={localVideoRef} autoPlay muted />
          <audio ref={remoteVideoRef} autoPlay />

          <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-blue-600 to-purple-600 p-1 mb-8 shadow-2xl shadow-blue-900/50">
            <div className="w-full h-full bg-gray-900 rounded-full flex items-center justify-center overflow-hidden border-4 border-black">
              <span className="text-4xl font-bold">{activeContact?.firstName[0]}{activeContact?.lastName[0]}</span>
            </div>
          </div>

          <h2 className="text-3xl font-bold mb-2">{activeContact?.firstName} {activeContact?.lastName}</h2>
          
          <div className="h-8 mb-12 flex items-center justify-center">
            {callStatus === 'CALLING' && <p className="text-gray-300 animate-pulse text-lg">{t('calling')}</p>}
            {callStatus === 'RINGING' && <p className="text-gray-300 animate-bounce text-lg">{t('incomingCall')}</p>}
            {callStatus === 'CONNECTED' && (
              <div className="flex gap-2 items-center text-green-400 text-lg">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                {t('inCall')} 00:00
              </div>
            )}
          </div>

          <div className="flex gap-6">
            {callStatus === 'RINGING' && (
              <button onClick={answerCall} className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center hover:bg-green-600 hover:scale-110 transition-all shadow-lg shadow-green-500/30">
                <Phone size={28} className="text-white" />
              </button>
            )}
            
            <button 
              onClick={callStatus === 'RINGING' ? rejectCall : endCall} 
              className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center hover:bg-red-600 hover:scale-110 transition-all shadow-lg shadow-red-500/30"
            >
              <PhoneOff size={28} className="text-white" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
