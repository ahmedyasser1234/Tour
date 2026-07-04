'use client';

import { useState } from 'react';
import { useRouter } from '@/i18n/routing';

export default function AddService() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'TRANSFER',
    price: '',
    capacity: '',
    imageUrl: '',
    vehicleType: '',
    modelYear: '',
    gallery: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        type: formData.type,
        price: parseFloat(formData.price),
        capacity: formData.capacity ? parseInt(formData.capacity) : null,
        imageUrl: formData.imageUrl,
        vehicleType: formData.vehicleType,
        modelYear: formData.modelYear,
        gallery: formData.gallery
      };

      const token = localStorage.getItem('token');
      
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/services', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        router.push('/admin/services');
        router.refresh();
      } else {
        alert('Failed to add service');
      }
    } catch (error) {
      console.error(error);
      alert('Error occurred while adding service');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto pb-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">إضافة خدمة / سيارة جديدة</h1>
        <button onClick={() => router.back()} className="text-gray-500 hover:text-gray-800 font-semibold">
          &larr; العودة
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <form onSubmit={handleSubmit} className="flex flex-col gap-6" dir="rtl">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-700">اسم الخدمة / موديل السيارة</label>
              <input type="text" name="name" required value={formData.name} onChange={handleChange} placeholder="مثال: ميني فان تويوتا 14 راكب" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C5A059] focus:outline-none" />
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-700">نوع الخدمة (Category)</label>
              <select name="type" value={formData.type} onChange={handleChange} className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C5A059] focus:outline-none">
                <option value="TRANSFER">انتقالات (Transfer)</option>
                <option value="TOUR_SAFARI">سفاري (Safari)</option>
                <option value="YACHT">يخت (Yacht)</option>
                <option value="WATER_SPORTS">ألعاب مائية (Water Sports)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-700">السعر (بالدولار $)</label>
              <input type="number" name="price" required min="0" value={formData.price} onChange={handleChange} placeholder="مثال: 50" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C5A059] focus:outline-none" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-700">سعة الركاب (اختياري)</label>
              <input type="number" name="capacity" min="1" value={formData.capacity} onChange={handleChange} placeholder="مثال: 14" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C5A059] focus:outline-none" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-700">نوع المركبة (مثال: SUV، ميني فان)</label>
              <input type="text" name="vehicleType" value={formData.vehicleType} onChange={handleChange} placeholder="مثال: SUV" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C5A059] focus:outline-none" />
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-700">سنة الموديل</label>
              <input type="text" name="modelYear" value={formData.modelYear} onChange={handleChange} placeholder="مثال: 2024" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C5A059] focus:outline-none" />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-gray-700">رابط الصورة الرئيسية (Primary Image URL)</label>
            <input type="text" name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="مثال: /suv.png" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C5A059] focus:outline-none text-left" dir="ltr" />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-gray-700">معرض الصور الإضافية (Gallery) - افصل بين الروابط بفاصلة</label>
            <textarea name="gallery" value={formData.gallery} onChange={handleChange} placeholder="مثال: /img1.png, /img2.png" className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C5A059] focus:outline-none text-left h-20" dir="ltr"></textarea>
            <span className="text-xs text-gray-500">أدخل روابط الصور الإضافية للسيارة مفصولة بفاصلة (,)</span>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-bold text-gray-700">وصف قصير</label>
            <textarea name="description" required value={formData.description} onChange={handleChange} placeholder="أدخل تفاصيل ومميزات السيارة أو الخدمة..." className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#C5A059] focus:outline-none h-32"></textarea>
          </div>

          <div className="mt-4">
            <button type="submit" disabled={loading} className="w-full bg-[#0B3D91] hover:bg-[#C5A059] text-white font-bold py-4 rounded-xl transition-colors shadow-md disabled:opacity-50 text-lg">
              {loading ? 'جاري الإضافة...' : 'حفظ الخدمة'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
