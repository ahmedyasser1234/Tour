'use client';
import { useEffect, useState } from 'react';
import { Link } from '@/i18n/routing';

export default function AdminRoutes() {
  const [routes, setRoutes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/routes')
      .then(res => res.json())
      .then(data => {
        setRoutes(data);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;
    const token = localStorage.getItem('token');
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/routes/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setRoutes(routes.filter(r => r.id !== id));
    } catch (e) {
      console.error(e);
      alert('حدث خطأ أثناء الحذف');
    }
  };

  if (loading) return <div className="p-8 text-center text-[#C5A059] font-bold">جاري التحميل...</div>;

  return (
    <div dir="rtl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-[#0B3D91]">تسعير المشاوير</h1>
        <Link href="/admin/routes/new" className="bg-[#0B3D91] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#C5A059] hover:text-[#111111] transition-colors shadow-md">
          + إضافة مسار جديد
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="text-gray-500 border-b border-gray-100">
                <th className="pb-4 font-bold">الرقم</th>
                <th className="pb-4 font-bold">التصنيف</th>
                <th className="pb-4 font-bold">من (نقطة الانطلاق)</th>
                <th className="pb-4 font-bold">إلى (الوجهة)</th>
                <th className="pb-4 font-bold">السعر</th>
                <th className="pb-4 font-bold">الوقت المحدد (اختياري)</th>
                <th className="pb-4 font-bold">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {routes.map((r: any) => (
                <tr key={r.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="py-5 font-bold text-gray-700">#{r.id}</td>
                  <td className="py-5 font-bold text-[#0B3D91]">{r.category === 'SINAI' ? 'جنوب سيناء' : r.category === 'INTERCITY' ? 'بين المحافظات' : 'شرم الشيخ'}</td>
                  <td className="py-5 font-bold text-gray-900">{r.pickup}</td>
                  <td className="py-5 font-bold text-gray-900">{r.dropoff}</td>
                  <td className="py-5 font-bold text-green-600">${r.price}</td>
                  <td className="py-5 font-bold text-gray-600">{r.time ? r.time : 'غير محدد'}</td>
                  <td className="py-5">
                    <Link href={`/admin/routes/${r.id}/edit`} className="text-[#C5A059] font-bold hover:text-[#a08248] ml-4 transition-colors">تعديل</Link>
                    <button onClick={() => handleDelete(r.id)} className="text-red-500 font-bold hover:text-red-700 transition-colors">حذف</button>
                  </td>
                </tr>
              ))}
              {routes.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500 font-medium">لا توجد مسارات مسجلة.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}