'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';

export default function UserDashboard() {
  const t = useTranslations('dashboard');
  const [bookings, setBookings] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    Promise.all([
      fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/bookings/my-bookings', {
        headers: { 'Authorization': `Bearer ${token}` }
      }).then(res => res.json()),
      fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/notifications/my-notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      }).then(res => res.json())
    ]).then(([bookingsData, notificationsData]) => {
      setBookings(bookingsData);
      setNotifications(notificationsData);
      setLoading(false);
    }).catch(err => {
      console.error(err);
      setLoading(false);
    });
  }, [router]);

  const markAsRead = async (id: number) => {
    const token = localStorage.getItem('token');
    await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/notifications/${id}/read`, {
      method: 'PATCH',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  if (loading) return <div className="min-h-screen pt-32 text-center text-gray-500">{t('loading')}</div>;

  return (
    <div className="min-h-screen bg-[#f8f9fa] pt-32 pb-12 px-4 relative">
      {/* Decorative Banner */}
      <div className="absolute top-0 left-0 right-0 h-64 bg-[#0B3D91] overflow-hidden -z-10">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
      </div>

      <div className="max-w-7xl mx-auto">
        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-8 mb-8 flex flex-col md:flex-row items-center justify-between">
          <div className="flex items-center gap-6">
            <div className="w-20 h-20 bg-[#C5A059] rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-md">
              👤
            </div>
            <div>
              <h1 className="text-3xl font-black text-gray-900">{t('myBookings')}</h1>
              <p className="text-gray-500 mt-1">مرحباً بك في لوحة التحكم الخاصة بك</p>
            </div>
          </div>
          <div className="mt-6 md:mt-0 flex gap-4">
            <button onClick={() => router.push('/dashboard/chat')} className="px-6 py-3 bg-[#0B3D91] text-white rounded-xl font-bold shadow-md hover:bg-blue-800 transition-colors flex items-center gap-2">
              <span>💬</span> الدعم الفني
            </button>
            <button onClick={() => router.push('/tours')} className="px-6 py-3 bg-[#C5A059] text-white rounded-xl font-bold shadow-md hover:bg-[#b5952f] transition-colors">
              حجز رحلة جديدة
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Col: Bookings */}
          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <span>🗓️</span> سجل الحجوزات
              </h2>
              
              {bookings.length > 0 ? (
                <div className="space-y-4">
                  {bookings.map((b) => (
                    <div key={b.id} className="group relative overflow-hidden flex flex-col sm:flex-row items-start sm:items-center justify-between p-6 border border-gray-100 rounded-2xl hover:border-[#C5A059] transition-all hover:shadow-md bg-white">
                      <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#C5A059] transform scale-y-0 group-hover:scale-y-100 transition-transform"></div>
                      <div>
                        <h3 className="font-bold text-lg text-gray-900">{b.service ? b.service.name : 'مشوار خاص'}</h3>
                        <div className="text-sm text-gray-500 mt-2 flex flex-wrap gap-4">
                          <span className="flex items-center gap-1">📅 {new Date(b.date).toLocaleDateString()} {b.time}</span>
                          <span className="flex items-center gap-1">🏷️ BKG-{b.id.toString().padStart(4, '0')}</span>
                          {b.transferType && <span className="flex items-center gap-1">🚗 {b.transferType === 'local' ? 'داخلي' : 'خارجي'}</span>}
                        </div>
                      </div>
                      <div className="mt-4 sm:mt-0 text-right">
                        <div className="font-black text-2xl text-[#0B3D91] mb-2">${b.totalPrice}</div>
                        <span className={`px-4 py-1.5 rounded-full text-xs font-bold inline-block mb-2 ${
                          b.status === 'COMPLETED' ? 'bg-gray-100 text-gray-600' : 
                          b.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {b.status}
                        </span>
                        {b.status === 'PENDING' && (
                          <button
                            onClick={async () => {
                              try {
                                const token = localStorage.getItem('token');
                                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/stripe/create-checkout-session`, {
                                  method: 'POST',
                                  headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                  },
                                  body: JSON.stringify({
                                    bookingId: b.id,
                                    amount: b.totalPrice,
                                    successUrl: `${window.location.origin}/success`,
                                    cancelUrl: `${window.location.origin}/cancel`
                                  })
                                });
                                const data = await res.json();
                                if (data.url) {
                                  window.location.href = data.url;
                                }
                              } catch (err) {
                                console.error('Payment error', err);
                              }
                            }}
                            className="block w-full text-center px-4 py-2 mt-2 bg-[#0B3D91] text-white rounded-lg text-sm font-bold shadow hover:bg-blue-800 transition-colors"
                          >
                            💳 ادفع الآن
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-gray-50 rounded-2xl border border-dashed border-gray-300">
                  <div className="text-5xl mb-4">🏖️</div>
                  <p className="text-gray-500 font-medium text-lg">{t('noBookings')}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Col: Notifications */}
          <div>
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8 sticky top-32">
              <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center justify-between">
                <span className="flex items-center gap-2">🔔 الإشعارات</span>
                {notifications.filter(n => !n.isRead).length > 0 && (
                  <span className="bg-red-500 text-white text-xs px-3 py-1 rounded-full font-bold shadow-sm">
                    {notifications.filter(n => !n.isRead).length} جديد
                  </span>
                )}
              </h2>

              {notifications.length > 0 ? (
                <div className="space-y-4">
                  {notifications.map(n => (
                    <div key={n.id} onClick={() => !n.isRead && markAsRead(n.id)} className={`p-5 border rounded-2xl cursor-pointer transition-all hover:scale-[1.02] ${n.isRead ? 'bg-white border-gray-100' : 'bg-blue-50 border-blue-200 shadow-sm'}`}>
                      <div className="flex items-start justify-between">
                        <h4 className={`text-sm ${n.isRead ? 'font-semibold text-gray-700' : 'font-bold text-[#0B3D91]'}`}>{n.title}</h4>
                        {!n.isRead && <span className="w-2 h-2 rounded-full bg-red-500 mt-1"></span>}
                      </div>
                      <p className="text-sm text-gray-600 mt-2 leading-relaxed">{n.message}</p>
                      <span className="text-xs text-gray-400 mt-3 font-medium block">{new Date(n.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-sm text-center py-8">{t('noNotifications')}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
