import { Link } from '@/i18n/routing';

export default async function AdminServices() {
  let services = [];
  try {
    const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/services', { cache: 'no-store' });
    if (res.ok) {
      services = await res.json();
    }
  } catch (error) {
    console.error('Failed to fetch services:', error);
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-[#0B3D91]">إدارة الخدمات (سيارات، سفاري، يخوت)</h1>
        <Link href="/admin/services/new" className="bg-[#0B3D91] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#C5A059] hover:text-[#111111] transition-colors shadow-md">
          + إضافة خدمة جديدة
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
                      {s.imageUrl ? <img src={s.imageUrl} alt={s.name} className="object-cover w-full h-full" /> : null}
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
                    <button className="text-[#C5A059] font-bold hover:text-[#a08248] ml-4 transition-colors">تعديل</button>
                    <button className="text-red-500 font-bold hover:text-red-700 transition-colors">حذف</button>
                  </td>
                </tr>
              ))}
              {services.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500 font-medium">لا توجد خدمات مسجلة.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
