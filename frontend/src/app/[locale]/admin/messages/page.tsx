'use client';
import { useEffect, useState } from 'react';

export default function AdminMessages() {
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMsgId, setSelectedMsgId] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/messages', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        setMessages(data);
        if (data.length > 0) {
          setSelectedMsgId(data[0].id);
        }
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  const markAsRead = async (id: number) => {
    const token = localStorage.getItem('token');
    await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/messages/${id}/read`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setMessages(messages.map(m => m.id === id ? { ...m, isRead: true } : m));
  };

  const deleteMessage = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذه الرسالة؟')) return;
    const token = localStorage.getItem('token');
    await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/messages/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const newMessages = messages.filter(m => m.id !== id);
    setMessages(newMessages);
    if (selectedMsgId === id) {
      setSelectedMsgId(newMessages.length > 0 ? newMessages[0].id : null);
    }
  };

  if (loading) return <div className="p-8 text-center text-[#C5A059] font-bold">جاري تحميل الرسائل...</div>;

  const selectedMsg = messages.find(m => m.id === selectedMsgId);

  return (
    <div dir="rtl" className="h-[85vh] flex flex-col">
      <h1 className="text-3xl font-bold text-[#0B3D91] mb-6 shrink-0">صندوق الرسائل (Inbox)</h1>

      <div className="flex-1 flex bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        
        {/* Sidebar - Message List */}
        <div className="w-1/3 border-l border-gray-200 flex flex-col bg-gray-50">
          <div className="p-4 border-b border-gray-200 bg-white">
            <h2 className="font-bold text-gray-800">المحادثات ({messages.length})</h2>
          </div>
          <div className="flex-1 overflow-y-auto">
            {messages.length > 0 ? (
              messages.map(m => (
                <div 
                  key={m.id} 
                  onClick={() => {
                    setSelectedMsgId(m.id);
                    if (!m.isRead) markAsRead(m.id);
                  }}
                  className={`p-4 border-b border-gray-100 cursor-pointer transition-colors ${selectedMsgId === m.id ? 'bg-blue-100 border-l-4 border-l-[#0B3D91]' : 'hover:bg-gray-100 bg-white'} ${!m.isRead ? 'font-bold' : ''}`}
                >
                  <div className="flex justify-between items-start mb-1">
                    <h3 className={`text-sm truncate pr-2 ${!m.isRead ? 'text-gray-900' : 'text-gray-700'}`}>
                      {m.name}
                    </h3>
                    <span className="text-xs text-gray-500 whitespace-nowrap">
                      {new Date(m.createdAt).toLocaleDateString('ar-EG', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                  <p className={`text-xs truncate ${!m.isRead ? 'text-[#0B3D91]' : 'text-gray-500'}`}>
                    {m.subject || 'بدون عنوان'}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 font-bold py-12">لا توجد رسائل حالياً.</p>
            )}
          </div>
        </div>

        {/* Main Content - Chat View */}
        <div className="w-2/3 flex flex-col bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] bg-gray-50/50">
          {selectedMsg ? (
            <>
              <div className="p-4 border-b border-gray-200 bg-white flex justify-between items-center shrink-0 shadow-sm z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#0B3D91] flex items-center justify-center text-white font-bold text-lg">
                    {selectedMsg.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-bold text-gray-900">{selectedMsg.name}</h2>
                    <p className="text-xs text-gray-500">{selectedMsg.email}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => deleteMessage(selectedMsg.id)} className="text-sm px-4 py-1.5 font-bold bg-white border border-red-500 text-red-500 rounded-lg hover:bg-red-50 hover:shadow transition">
                    حذف المحادثة
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
                <div className="flex justify-center">
                  <span className="text-xs font-medium text-gray-400 bg-gray-100 px-3 py-1 rounded-full">
                    {new Date(selectedMsg.createdAt).toLocaleString('ar-EG')}
                  </span>
                </div>
                
                <div className="flex items-start max-w-[80%] gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#0B3D91] shrink-0 flex items-center justify-center text-white text-xs font-bold mt-1">
                    {selectedMsg.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="bg-white p-4 rounded-2xl rounded-tr-sm shadow-sm border border-gray-100">
                    <h4 className="font-bold text-[#0B3D91] mb-2 text-sm border-b pb-2">{selectedMsg.subject || 'بدون عنوان'}</h4>
                    <p className="text-gray-800 whitespace-pre-wrap text-sm leading-relaxed">{selectedMsg.message}</p>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center text-gray-400 font-medium">
              يرجى اختيار رسالة لعرضها
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
