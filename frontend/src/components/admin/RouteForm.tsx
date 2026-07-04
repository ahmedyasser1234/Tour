'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface RouteFormProps {
  initialData?: any;
  title: string;
}

export function RouteForm({ initialData, title }: RouteFormProps) {
  const [formData, setFormData] = useState({
    category: initialData?.category || 'SHARM',
    pickup: initialData?.pickup || '',
    dropoff: initialData?.dropoff || '',
    price: initialData?.price || 0,
    time: initialData?.time || '',
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');
    
    try {
      const url = initialData 
        ? `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/routes/${initialData.id}`
        : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/routes`;
        
      const method = initialData ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price)
        })
      });

      if (!res.ok) throw new Error('Failed to save');
      
      router.back();
      router.refresh();
    } catch (error) {
      console.error(error);
      alert('حدث خطأ أثناء حفظ البيانات');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
      <h2 className="text-2xl font-bold text-[#0B3D91] mb-6">{title}</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">التصنيف</label>
          <select
            value={formData.category}
            onChange={(e) => setFormData({...formData, category: e.target.value})}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
          >
            <option value="SHARM">شرم الشيخ (داخل المدينة)</option>
            <option value="SINAI">جنوب سيناء (بين المدن)</option>
            <option value="INTERCITY">بين المحافظات (Intercity)</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">من (نقطة الانطلاق)</label>
            <input
              required
              type="text"
              value={formData.pickup}
              onChange={(e) => setFormData({...formData, pickup: e.target.value})}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
              placeholder="المطار / الفندق..."
            />
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">إلى (الوجهة)</label>
            <input
              required
              type="text"
              value={formData.dropoff}
              onChange={(e) => setFormData({...formData, dropoff: e.target.value})}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
              placeholder="خليج نعمة / دهب..."
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">السعر ($)</label>
          <input
            required
            type="number"
            min="0"
            value={formData.price}
            onChange={(e) => setFormData({...formData, price: e.target.value})}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">الوقت المحدد للرحلة (اختياري)</label>
          <input
            type="time"
            value={formData.time}
            onChange={(e) => setFormData({...formData, time: e.target.value})}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-[#0B3D91] text-white py-3 rounded-xl font-bold hover:bg-[#082a63] transition-colors disabled:opacity-50"
          >
            {loading ? 'جاري الحفظ...' : 'حفظ البيانات'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-8 bg-gray-100 text-gray-700 py-3 rounded-xl font-bold hover:bg-gray-200 transition-colors"
          >
            إلغاء
          </button>
        </div>
      </form>
    </div>
  );
}
