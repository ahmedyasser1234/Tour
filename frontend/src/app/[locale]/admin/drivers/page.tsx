'use client';
import { useEffect, useState } from 'react';
import { Link } from '@/i18n/routing';

export default function DriversPage() {
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDrivers = async () => {
    try {
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/drivers');
      const data = await res.json();
      if (Array.isArray(data)) {
        setDrivers(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف السائق؟ سيتم حذف جميع جداوله أيضاً!')) return;
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/drivers/${id}`, {
        method: 'DELETE'
      });
      fetchDrivers();
    } catch (e) {
      console.error(e);
      alert('حدث خطأ أثناء الحذف');
    }
  };

  if (loading) return <div className="p-8 text-center text-[#C5A059] font-bold">جاري التحميل...</div>;

  const getLocalizedName = (jsonString: string) => {
    if (!jsonString) return '';
    try {
      const parsed = JSON.parse(jsonString);
      return parsed.ar || parsed.en || jsonString;
    } catch (e) {
      return jsonString;
    }
  };

  return (
    <div dir="rtl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-[#0B3D91]">إدارة السائقين والمواعيد</h1>
        <Link href="/admin/drivers/new" className="bg-[#0B3D91] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#C5A059] hover:text-[#111111] transition-colors shadow-md">
          + إضافة سائق
        </Link>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="text-gray-500 border-b border-gray-100">
                <th className="pb-4 font-bold w-16">الصورة</th>
                <th className="pb-4 font-bold w-16">الرقم</th>
                <th className="pb-4 font-bold w-48">الاسم</th>
                <th className="pb-4 font-bold w-48">الإيميل</th>
                <th className="pb-4 font-bold w-32">رقم الهاتف</th>
                <th className="pb-4 font-bold">جداول العمل (الرحلات)</th>
                <th className="pb-4 font-bold w-32">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {drivers.map((driver: any) => (
                <tr key={driver.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="py-5 pl-4">
                    {driver.imageUrl ? (
                      <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-sm">
                        <img src={driver.imageUrl} alt={driver.name} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-100 border-2 border-white shadow-sm flex items-center justify-center text-gray-400 text-xs">
                        بدون
                      </div>
                    )}
                  </td>
                  <td className="py-5 font-bold text-gray-700">#{driver.id}</td>
                  <td className="py-5 font-bold text-gray-900">{driver.name}</td>
                  <td className="py-5 text-gray-500 truncate max-w-[200px]" title={driver.email}>{driver.email || 'غير محدد'}</td>
                  <td className="py-5 font-bold text-gray-700 whitespace-nowrap" dir="ltr">{driver.phone}</td>
                  <td className="py-5 pr-4">
                    <div className="flex flex-col gap-2 max-w-sm">
                      {driver.schedules && driver.schedules.length > 0 ? (
                        driver.schedules.map((schedule: any) => (
                          <div key={schedule.id} className="bg-blue-50 p-2.5 rounded-lg border border-blue-100 flex justify-between items-center shadow-sm">
                            <div>
                              <span className="font-bold text-[#0B3D91] block mb-1 whitespace-pre-wrap">{getLocalizedName(schedule.service?.name)}</span>
                              <span className="text-gray-600 block text-xs">📅 {schedule.departureDays}</span>
                              <span className="text-gray-600 text-xs mt-1 block">⏰ {schedule.departureTime}</span>
                            </div>
                          </div>
                        ))
                      ) : (
                        <span className="text-gray-400 text-xs">لا يوجد جداول</span>
                      )}
                      <Link href={`/admin/trip-schedules/new?driverId=${driver.id}`} className="text-xs text-center text-[#C5A059] border border-[#C5A059] rounded-lg py-1.5 mt-1 hover:bg-[#C5A059] hover:text-white transition shadow-sm font-bold">
                        + إضافة جدول
                      </Link>
                    </div>
                  </td>
                  <td className="py-5 align-top">
                    <div className="flex flex-col gap-2">
                      <Link href={`/admin/drivers/${driver.id}/edit`} className="text-[#C5A059] font-bold hover:text-[#a08248] transition-colors">تعديل</Link>
                      <button onClick={() => handleDelete(driver.id)} className="text-red-500 text-right font-bold hover:text-red-700 transition-colors">حذف</button>
                    </div>
                  </td>
                </tr>
              ))}
              {drivers.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500 font-medium">لا يوجد سائقين.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
