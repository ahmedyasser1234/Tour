'use client';
import { useEffect, useState } from 'react';
import { Link } from '@/i18n/routing';

export default function AdminDestinations() {
  const [destinations, setDestinations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/destinations')
      .then(res => res.json())
      .then(data => {
        setDestinations(data);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذه المدينة؟')) return;
    const token = localStorage.getItem('token');
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/destinations/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setDestinations(destinations.filter(d => d.id !== id));
    } catch (e) {
      console.error(e);
      alert('حدث خطأ أثناء الحذف');
    }
  };

  if (loading) return <div className="p-8 text-center text-[#C5A059] font-bold">جاري التحميل...</div>;

  return (
    <div dir="rtl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-[#0B3D91]">المدن السياحية والمناطق</h1>
        <Link href="/admin/destinations/new" className="bg-[#0B3D91] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#C5A059] hover:text-[#111111] transition-colors shadow-md">
          + إضافة مدينة جديدة
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {destinations.map((d: any) => (
            <div key={d.id} className="border border-gray-100 rounded-xl overflow-hidden hover:shadow-md transition-shadow">
              <div className="h-40 bg-gray-200 relative">
                {d.imageUrl && <img src={d.imageUrl} alt={d.name} className="object-cover w-full h-full" />}
              </div>
              <div className="p-4">
                <h3 className="text-lg font-bold text-gray-900 mb-1">{d.name}</h3>
                <p className="text-sm text-gray-500 mb-4 truncate">{d.description}</p>
                <div className="flex gap-2">
                  <Link href={`/admin/destinations/${d.id}/edit`} className="flex-1 border border-[#C5A059] text-[#C5A059] rounded-lg py-1.5 text-sm font-bold hover:bg-[#C5A059] hover:text-white transition-colors text-center block">
                    تعديل
                  </Link>
                  <button onClick={() => handleDelete(d.id)} className="flex-1 border border-red-500 text-red-500 rounded-lg py-1.5 text-sm font-bold hover:bg-red-500 hover:text-white transition-colors">
                    حذف
                  </button>
                </div>
              </div>
            </div>
          ))}
          {destinations.length === 0 && (
            <p className="text-gray-500 col-span-4 text-center py-8 font-bold">لا توجد مدن مسجلة.</p>
          )}
        </div>
      </div>
    </div>
  );
}