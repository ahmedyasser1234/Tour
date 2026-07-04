'use client';
import { useEffect, useState } from 'react';

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      window.location.href = '/ar/admin/login';
      return;
    }

    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/users', {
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
          setUsers(data);
        } else {
          setUsers([]);
        }
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا المستخدم نهائياً؟')) return;
    const token = localStorage.getItem('token');
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/users/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setUsers(users.filter(u => u.id !== id));
    } catch (e) {
      console.error(e);
      alert('حدث خطأ أثناء الحذف');
    }
  };

  const promoteToAdmin = async (id: number) => {
    if (!confirm('هل أنت متأكد من ترقية هذا المستخدم لمدير (Admin)؟')) return;
    const token = localStorage.getItem('token');
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/users/${id}`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ role: 'ADMIN' })
      });
      setUsers(users.map(u => u.id === id ? { ...u, role: 'ADMIN' } : u));
    } catch (e) {
      console.error(e);
      alert('حدث خطأ أثناء الترقية');
    }
  };

  if (loading) return <div className="p-8 text-center text-[#C5A059] font-bold">جاري تحميل المستخدمين...</div>;

  return (
    <div dir="rtl">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-[#0B3D91]">إدارة المستخدمين</h1>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead>
              <tr className="text-gray-500 border-b border-gray-100">
                <th className="pb-4 font-bold">الرقم</th>
                <th className="pb-4 font-bold">الاسم</th>
                <th className="pb-4 font-bold">البريد الإلكتروني</th>
                <th className="pb-4 font-bold">الدور</th>
                <th className="pb-4 font-bold">الحالة</th>
                <th className="pb-4 font-bold">تاريخ التسجيل</th>
                <th className="pb-4 font-bold">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {users.map((u: any) => (
                <tr key={u.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="py-5 font-bold text-gray-700">#{u.id}</td>
                  <td className="py-5 font-bold text-gray-900">{u.firstName} {u.lastName}</td>
                  <td className="py-5 font-medium text-gray-600">{u.email}</td>
                  <td className="py-5">
                    <span className={`px-4 py-1.5 rounded-lg text-xs font-bold ${u.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' : 'bg-blue-50 text-blue-700'}`}>
                      {u.role === 'ADMIN' ? 'مدير نظام' : 'مستخدم'}
                    </span>
                  </td>
                  <td className="py-5">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${u.isVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {u.isVerified ? 'مفعل' : 'غير مفعل'}
                    </span>
                  </td>
                  <td className="py-5 text-gray-500">{new Date(u.createdAt).toLocaleDateString('ar-EG')}</td>
                  <td className="py-5">
                    {u.role !== 'ADMIN' && (
                      <button onClick={() => promoteToAdmin(u.id)} className="text-[#C5A059] font-bold hover:text-[#a08248] ml-4 transition-colors">
                        ترقية لمدير
                      </button>
                    )}
                    <button onClick={() => handleDelete(u.id)} className="text-red-500 font-bold hover:text-red-700 transition-colors">
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500 font-medium">لا يوجد مستخدمين مسجلين.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
