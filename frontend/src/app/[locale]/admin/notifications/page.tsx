'use client';
import { useEffect, useState } from 'react';

export default function AdminNotifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/ar/admin/login';
      return;
    }

    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/notifications/my-notifications', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem('token');
          window.location.href = '/ar/admin/login';
          throw new Error('Unauthorized');
        }
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          setNotifications(data);
        } else {
          setNotifications([]);
        }
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  const markAsRead = async (id: number) => {
    const token = localStorage.getItem('token');
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/notifications/${id}/read`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
    } catch (e) {
      console.error(e);
    }
  };

  const markAllAsRead = async () => {
    const token = localStorage.getItem('token');
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/notifications/read-all`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setNotifications(notifications.map(n => ({ ...n, isRead: true })));
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <div className="p-8 text-center text-[#C5A059] font-bold">جاري تحميل الإشعارات...</div>;

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div dir="rtl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-[#0B3D91]">الإشعارات</h1>
        {unreadCount > 0 && (
          <button 
            onClick={markAllAsRead} 
            className="bg-white border border-[#C5A059] text-[#C5A059] px-6 py-2.5 rounded-xl font-bold hover:bg-[#C5A059] hover:text-white transition-colors shadow-sm"
          >
            تحديد الكل كمقروء
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {notifications.length > 0 ? (
          <div className="flex flex-col">
            {notifications.map(n => (
              <div 
                key={n.id} 
                onClick={() => !n.isRead && markAsRead(n.id)}
                className={`p-6 border-b border-gray-100 last:border-0 transition-colors flex justify-between items-start ${n.isRead ? 'bg-white' : 'bg-blue-50/50 hover:bg-blue-50 cursor-pointer'}`}
              >
                <div className="flex items-start gap-4">
                  <div className={`mt-1 w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${n.isRead ? 'bg-gray-100 text-gray-400' : 'bg-[#0B3D91] text-[#C5A059]'}`}>
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                  </div>
                  <div>
                    <h3 className={`font-bold text-lg mb-1 ${n.isRead ? 'text-gray-700' : 'text-[#0B3D91]'}`}>
                      {n.title}
                    </h3>
                    <p className={`text-sm ${n.isRead ? 'text-gray-500' : 'text-gray-800'}`}>
                      {n.message}
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      {new Date(n.createdAt).toLocaleString('ar-EG')}
                    </p>
                  </div>
                </div>
                {!n.isRead && (
                  <div className="w-3 h-3 bg-red-500 rounded-full mt-2"></div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center flex flex-col items-center justify-center">
            <svg className="w-16 h-16 text-gray-200 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
            <p className="text-gray-500 font-bold text-lg">لا توجد إشعارات حالياً.</p>
          </div>
        )}
      </div>
    </div>
  );
}
