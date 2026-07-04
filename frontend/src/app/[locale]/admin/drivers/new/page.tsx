'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function DriverForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    imageUrl: '',
  });
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [alert, setAlert] = useState<{show: boolean, message: string, type: 'success' | 'error'}>({ show: false, message: '', type: 'error' });

  const showAlert = (message: string, type: 'success' | 'error') => {
    setAlert({ show: true, message, type });
    setTimeout(() => setAlert(prev => ({ ...prev, show: false })), 4000);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImage(true);
    const data = new FormData();
    data.append('file', file);

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/upload`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: data,
      });

      if (!res.ok) {
        showAlert('فشل رفع الصورة! يرجى التأكد من إعدادات Cloudinary في الباك إند.', 'error');
        setUploadingImage(false);
        return;
      }
      const result = await res.json();
      setFormData(prev => ({ ...prev, imageUrl: result.url }));
    } catch (error) {
      showAlert('فشل رفع الصورة! تأكد من اتصال الخادم.', 'error');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/drivers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (!res.ok) throw new Error('Failed to save');
      showAlert('تم حفظ بيانات السائق بنجاح', 'success');
      setTimeout(() => {
        router.push('/admin/drivers');
        router.refresh();
      }, 1000);
    } catch (error) {
      console.error(error);
      showAlert('حدث خطأ أثناء حفظ بيانات السائق', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 relative">
      {/* Custom Alert */}
      {alert.show && (
        <div className={`fixed top-10 left-1/2 -translate-x-1/2 px-6 py-4 rounded-xl shadow-2xl z-50 flex items-center gap-4 text-white font-bold transition-all animate-fade-in-down ${alert.type === 'error' ? 'bg-[#0B3D91] border-2 border-red-500' : 'bg-[#C5A059] border-2 border-green-500'}`}>
          <span className="text-2xl">{alert.type === 'error' ? '⚠️' : '✅'}</span>
          <span>{alert.message}</span>
        </div>
      )}

      <h2 className="text-2xl font-bold text-[#0B3D91] mb-6">إضافة سائق جديد</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">اسم السائق</label>
          <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none" />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">الإيميل</label>
          <input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none" dir="ltr" />
        </div>
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">رقم الهاتف</label>
          <input required type="text" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none" dir="ltr" />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">صورة السائق</label>
          <div className="flex items-center gap-4">
            {formData.imageUrl && (
              <div className="w-20 h-20 relative rounded-xl overflow-hidden border border-gray-200">
                <img src={formData.imageUrl} alt="Driver" className="object-cover w-full h-full" />
              </div>
            )}
            <label className="cursor-pointer bg-white border-2 border-dashed border-gray-300 px-6 py-4 rounded-xl hover:border-[#C5A059] hover:bg-orange-50 transition flex-1 text-center">
              <span className="text-[#C5A059] font-bold">{uploadingImage ? 'جاري الرفع...' : 'اضغط لرفع صورة للسائق'}</span>
              <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploadingImage} />
            </label>
          </div>
        </div>

        <button disabled={loading} className="w-full py-4 bg-[#C5A059] text-[#111111] rounded-xl font-bold hover:bg-[#a08248] transition-colors">
          {loading ? 'جاري الحفظ...' : 'حفظ بيانات السائق'}
        </button>
      </form>
    </div>
  );
}
