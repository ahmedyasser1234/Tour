const fs = require('fs');
const path = require('path');

const pages = [
  {dir: 'safari', type: 'TOUR_SAFARI', title: 'إدارة رحلات السفاري', btn: '+ إضافة رحلة سفاري', typeColor: 'green'},
  {dir: 'intercity', type: 'INTERCITY', title: 'الرحلات بين المحافظات', btn: '+ إضافة رحلة', typeColor: 'purple'},
  {dir: 'yachts', type: 'YACHT', title: 'إدارة رحلات اليخوت', btn: '+ إضافة يخت', typeColor: 'blue'},
  {dir: 'dolphin-show', type: 'DOLPHIN_SHOW', title: 'عروض الدولفين', btn: '+ إضافة عرض', typeColor: 'pink'},
  {dir: 'night-club', type: 'NIGHT_CLUB', title: 'النايت كلاب', btn: '+ إضافة حفلة', typeColor: 'red'}
];

pages.forEach(p => {
  const fileContent = `'use client';
import { useEffect, useState } from 'react';
import { Link } from '@/i18n/routing';

export default function AdminPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/services?type=${p.type}')
      .then(res => res.json())
      .then(data => {
        setServices(data);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من الحذف؟')) return;
    const token = localStorage.getItem('token');
    try {
      await fetch(\`\${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/services/\${id}\`, {
        method: 'DELETE',
        headers: { 'Authorization': \`Bearer \${token}\` }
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
        <h1 className="text-3xl font-bold text-[#0B3D91]">${p.title}</h1>
        <Link href="/admin/${p.dir}/new" className="bg-[#0B3D91] text-white px-6 py-2.5 rounded-xl font-bold hover:bg-[#C5A059] hover:text-[#111111] transition-colors shadow-md">
          ${p.btn}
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
                    <span className="px-4 py-1.5 bg-${p.typeColor}-50 text-${p.typeColor}-700 rounded-lg text-xs font-bold">
                      {s.type}
                    </span>
                  </td>
                  <td className="py-5 font-bold text-green-600">\${s.price}</td>
                  <td className="py-5">
                    <button className="text-[#C5A059] font-bold hover:text-[#a08248] ml-4 transition-colors">تعديل</button>
                    <button onClick={() => handleDelete(s.id)} className="text-red-500 font-bold hover:text-red-700 transition-colors">حذف</button>
                  </td>
                </tr>
              ))}
              {services.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500 font-medium">لا توجد بيانات مسجلة.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}`;

  const dirPath = path.join('src', 'app', '[locale]', 'admin', p.dir);
  if (!fs.existsSync(dirPath)) fs.mkdirSync(dirPath, { recursive: true });
  const filePath = path.join(dirPath, 'page.tsx');
  fs.writeFileSync(filePath, fileContent);
  console.log('Updated ' + p.dir);
});
