import { RevenueChart, TopServicesPieChart } from '@/components/admin/AdminCharts';
import { cookies } from 'next/headers';

export default async function AdminDashboard() {
  let bookings = [];
  let statsData = {
    totalUsers: 0,
    totalRevenue: 0,
    totalBookings: 0,
    revenueChart: [],
    topServices: []
  };
  
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    const headers: any = { 'Content-Type': 'application/json' };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const [bRes, statsRes] = await Promise.all([
      fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/bookings', { headers, cache: 'no-store' }),
      fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/stats', { headers, cache: 'no-store' })
    ]);

    if (bRes.ok) bookings = await bRes.json();
    if (statsRes.ok) statsData = await statsRes.json();
  } catch (error) {
    console.error('Failed to fetch dashboard stats:', error);
  }

  const stats = [
    { 
      label: 'إجمالي الإيرادات', 
      value: `$${(statsData.totalRevenue || 0).toLocaleString()}`, 
      icon: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-green-500"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
    },
    { 
      label: 'إجمالي الحجوزات', 
      value: (statsData.totalBookings || 0).toString(), 
      icon: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-[#0B3D91]"><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>
    },
    { 
      label: 'أكثر خدمة طلباً', 
      value: statsData.topServices?.[0]?.name || 'لا يوجد', 
      icon: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-[#C5A059]"><path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 0 0-3.213-9.193 2.056 2.056 0 0 0-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 0 0-10.026 0 1.106 1.106 0 0 0-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" /></svg>
    },
    { 
      label: 'إجمالي المستخدمين', 
      value: (statsData.totalUsers || 0).toString(), 
      icon: <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-8 h-8 text-purple-500"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" /></svg>
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#0B3D91] mb-8">نظرة عامة على الإحصائيات</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((s, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow">
            <div>
              <p className="text-gray-500 text-sm font-bold mb-2">{s.label}</p>
              <h3 className="text-3xl font-black text-gray-900">{s.value}</h3>
            </div>
            <div className="p-4 bg-gray-50 rounded-xl">
              {s.icon}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2">
          <RevenueChart data={statsData.revenueChart || []} />
        </div>
        <div>
          <TopServicesPieChart data={statsData.topServices || []} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-8">
        <a href="/admin/services/new" className="bg-[#0B3D91] text-white p-4 rounded-xl text-center font-bold hover:bg-blue-800 transition-colors shadow-md">
          + إضافة خدمة جديدة
        </a>
        <a href="/admin/bookings" className="bg-[#C5A059] text-white p-4 rounded-xl text-center font-bold hover:bg-[#b5952f] transition-colors shadow-md">
          إدارة الحجوزات
        </a>
        <a href="/admin/users" className="bg-purple-600 text-white p-4 rounded-xl text-center font-bold hover:bg-purple-700 transition-colors shadow-md">
          إدارة المستخدمين
        </a>
        <a href="/admin/messages" className="bg-green-600 text-white p-4 rounded-xl text-center font-bold hover:bg-green-700 transition-colors shadow-md">
          صندوق الرسائل
        </a>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-[#0B3D91]">أحدث الحجوزات</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="text-gray-500 border-b border-gray-100">
                <th className="pb-4 font-bold">رقم الحجز</th>
                <th className="pb-4 font-bold">العميل</th>
                <th className="pb-4 font-bold">الخدمة</th>
                <th className="pb-4 font-bold">التاريخ والوقت</th>
                <th className="pb-4 font-bold">الإجمالي</th>
                <th className="pb-4 font-bold">الحالة</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {bookings.slice(0, 10).map((b: any) => (
                <tr key={b.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="py-5 font-bold text-gray-700">#BKG-{b.id.toString().padStart(4, '0')}</td>
                  <td className="py-5 font-semibold">{b.user ? `${b.user.firstName || 'زائر'} ${b.user.lastName || ''}` : 'زائر بدون حساب'}</td>
                  <td className="py-5">
                    {b.service ? (
                      <span className="font-semibold text-gray-800">{b.service.name}</span>
                    ) : (
                      <span className="text-[#0B3D91] font-bold">
                        مشوار خاص: {b.pickup || '?'} ← {b.dropoff || '?'}
                      </span>
                    )}
                  </td>
                  <td className="py-5 font-medium text-gray-600">{new Date(b.date).toLocaleDateString()} - {b.time}</td>
                  <td className="py-5 font-bold text-gray-900">${b.totalPrice}</td>
                  <td className="py-5">
                    <span className={`px-4 py-1.5 rounded-lg text-xs font-bold ${
                      b.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : 
                      b.status === 'PENDING' ? 'bg-yellow-100 text-yellow-700' : 
                      b.status === 'CANCELLED' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {b.status === 'CONFIRMED' ? 'مؤكد' : 
                       b.status === 'PENDING' ? 'قيد الانتظار' : 
                       b.status === 'CANCELLED' ? 'ملغي' : b.status}
                    </span>
                  </td>
                </tr>
              ))}
              {bookings.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500 font-medium">لا توجد حجوزات مسجلة حتى الآن</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
