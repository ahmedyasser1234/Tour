'use client';
import { useEffect, useState } from 'react';
import { Link } from '@/i18n/routing';

export default function AdminCars() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/services?type=TRANSFER')
      .then(res => res.json())
      .then(data => {
        setServices(data);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذه السيارة؟')) return;
    const token = localStorage.getItem('token');
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/services/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setServices(services.filter(s => s.id !== id));
    } catch (e) {
      console.error(e);
      alert('حدث خطأ أثناء الحذف');
    }
  };

  if (loading) return <div className="p-8 text-center text-[#C5A059] font-bold">جاري التحميل...</div>;

  return (
    <div dir="rtl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-[#0B3D91]">إدارة السيارات</h1>
        <Link href="/admin/cars/new" className="bg-[#0B3D91] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#C5A059] hover:text-[#111111] transition-colors shadow-md">
          + إضافة سيارة جديدة
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="text-gray-500 border-b border-gray-100">
                <th className="pb-4 font-bold">الرقم</th>
                <th className="pb-4 font-bold">الصورة</th>
                <th className="pb-4 font-bold">الاسم</th>
                <th className="pb-4 font-bold">النوع</th>
                <th className="pb-4 font-bold">السعر الأساسي</th>
                <th className="pb-4 font-bold">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {services.map((s: any) => (
                <tr key={s.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="py-5 font-bold text-gray-700">#{s.id}</td>
                  <td className="py-5">
                    <div className="w-16 h-12 rounded-lg bg-gray-100 overflow-hidden relative shadow-sm border border-gray-200">
                      {s.imageUrl && <img src={s.imageUrl} alt={s.name} className="object-cover w-full h-full" />}
                    </div>
                  </td>
                  <td className="py-5 font-bold text-gray-900">{s.name}</td>
                  <td className="py-5">
                    <span className="px-4 py-1.5 bg-blue-50 text-[#0B3D91] rounded-lg text-xs font-bold">
                      {s.type}
                    </span>
                  </td>
                  <td className="py-5 font-bold text-green-600">${s.price}</td>
                  <td className="py-5">
                    <Link href={`/services/${s.id}`} target="_blank" className="text-blue-500 font-bold hover:text-blue-700 ml-4 transition-colors">عرض التفاصيل</Link>
                    <Link href={`/admin/services/${s.id}/edit`} className="text-[#C5A059] font-bold hover:text-[#a08248] ml-4 transition-colors">تعديل</Link>
                    <button onClick={() => handleDelete(s.id)} className="text-red-500 font-bold hover:text-red-700 transition-colors">حذف</button>
                  </td>
                </tr>
              ))}
              {services.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500 font-medium">لا توجد سيارات مسجلة.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
