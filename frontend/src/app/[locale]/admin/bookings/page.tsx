'use client';
import { useEffect, useState } from 'react';

export default function AdminBookings() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('ALL');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/ar/admin/login';
      return;
    }
    
    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/bookings', {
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
          setBookings(data);
        } else {
          setBookings([]);
        }
      })
      .catch(console.error);
  }, []);

  const updateStatus = async (id: number, status: string) => {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/bookings/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      setBookings(bookings.map(b => b.id === id ? { ...b, status } : b));
    } catch (e) {
      console.error('Failed to update status', e);
    }
  };

  const tabs = [
    { id: 'ALL', label: 'الكل' },
    { id: 'TRANSFER', label: 'انتقالات' },
    { id: 'TOUR_SAFARI', label: 'سفاري' },
    { id: 'YACHT', label: 'يخوت' },
    { id: 'WATER_SPORTS', label: 'ألعاب مائية' },
  ];

  const filteredBookings = bookings.filter(b => {
    if (activeTab === 'ALL') return true;
    if (activeTab === 'TRANSFER') {
      return b.service?.type === 'TRANSFER' || (!b.service && b.pickup); // Includes custom transfers
    }
    return b.service?.type === activeTab;
  });

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#0B3D91] mb-8">إدارة الحجوزات والطلبات</h1>

      {/* Tabs */}
      <div className="flex gap-3 mb-6 overflow-x-auto pb-2">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-colors shadow-sm ${
              activeTab === tab.id
                ? 'bg-[#0B3D91] text-white'
                : 'bg-white text-gray-600 border border-gray-100 hover:bg-gray-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="text-gray-500 border-b border-gray-100">
                <th className="pb-4 font-bold">رقم الحجز</th>
                <th className="pb-4 font-bold">العميل</th>
                <th className="pb-4 font-bold">الخدمة</th>
                <th className="pb-4 font-bold">التاريخ والوقت</th>
                <th className="pb-4 font-bold">المبلغ</th>
                <th className="pb-4 font-bold">تحديث الحالة</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {filteredBookings.length > 0 ? filteredBookings.map((b: any) => (
                <tr key={b.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="py-5 font-bold text-gray-700">#BKG-{b.id.toString().padStart(4, '0')}</td>
                  <td className="py-5 font-semibold text-gray-900">{b.user ? `${b.user.firstName || 'زائر'} ${b.user.lastName || ''}` : 'زائر بدون حساب'}</td>
                  <td className="py-5">
                    {b.service ? (
                      <div>
                        <p className="font-bold text-gray-800">{b.service.name}</p>
                        <span className="text-xs text-gray-500 font-medium">{b.service.type}</span>
                      </div>
                    ) : (
                      <div>
                        <p className="font-bold text-[#0B3D91]">مشوار خاص</p>
                        <span className="text-xs text-gray-500 font-medium">{b.pickup || '?'} ← {b.dropoff || '?'}</span>
                      </div>
                    )}
                  </td>
                  <td className="py-5 font-medium text-gray-600">{new Date(b.date).toLocaleDateString()} - {b.time}</td>
                  <td className="py-5 font-bold text-gray-900">${b.totalPrice}</td>
                  <td className="py-5">
                    <select 
                      value={b.status} 
                      onChange={(e) => updateStatus(b.id, e.target.value)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold outline-none border cursor-pointer appearance-none ${
                        b.status === 'CONFIRMED' ? 'bg-green-100 text-green-700 border-green-200' : 
                        b.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700 border-yellow-200' : 
                        b.status === 'CANCELLED' ? 'bg-red-100 text-red-700 border-red-200' :
                        'bg-gray-100 text-gray-700 border-gray-200'
                      }`}
                    >
                      <option value="PENDING">قيد الانتظار</option>
                      <option value="CONFIRMED">مؤكد</option>
                      <option value="COMPLETED">مكتمل</option>
                      <option value="CANCELLED">ملغي</option>
                    </select>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500 font-medium">لا توجد حجوزات في هذا القسم.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
