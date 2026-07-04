'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface ServiceFormProps {
  type: string;
  initialData?: any;
  title: string;
}

export function ServiceForm({ type, initialData, title }: ServiceFormProps) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    price: initialData?.price || 0,
    capacity: initialData?.capacity || 4,
    imageUrl: initialData?.imageUrl || '',
    details: initialData?.details || '',
    features: initialData?.features || '',
    vehicleType: initialData?.vehicleType || '',
    modelYear: initialData?.modelYear || '',
    pickup: initialData?.pickup || '',
    dropoff: initialData?.dropoff || '',
    type: type,
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [uploadingImage, setUploadingImage] = useState(false);
  const [routes, setRoutes] = useState<any[]>([]);

  useEffect(() => {
    if (type === 'INTERCITY' || type === 'TRANSFER') {
      fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/routes?lang=ar')
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            const filtered = type === 'INTERCITY' 
              ? data.filter((r: any) => r.category === 'INTERCITY')
              : data.filter((r: any) => r.category !== 'INTERCITY');
            setRoutes(filtered);
          }
        })
        .catch(console.error);
    }
  }, [type]);

  const uniquePickups = Array.from(new Set(routes.map(r => r.pickup)));
  const uniqueDropoffs = Array.from(new Set(routes.map(r => r.dropoff)));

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
        alert('حدث خطأ أثناء رفع الصورة (تأكد من إعدادات كلاوديناري)');
        setUploadingImage(false);
        return;
      }
      const result = await res.json();
      setFormData(prev => ({ ...prev, imageUrl: result.url }));
    } catch (error) {
      alert('حدث خطأ أثناء رفع الصورة');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');
    
    try {
      const url = initialData 
        ? `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/services/${initialData.id}`
        : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/services`;
        
      const method = initialData ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          ...formData,
          price: Number(formData.price),
          capacity: Number(formData.capacity)
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        const message = Array.isArray(errData.message) ? errData.message.join(', ') : errData.message;
        throw new Error(message || 'Failed to save');
      }
      
      router.back();
      router.refresh();
    } catch (error: any) {
      console.error(error);
      alert('حدث خطأ أثناء حفظ البيانات: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  let namePlaceholder = "مثال: رحلة سفاري ليلي";
  let featuresPlaceholder = "مثال: التوصيل من وإلى الفندق، عشاء بدوي، مرشد سياحي";

  switch (type) {
    case 'NIGHT_CLUB':
    case 'NIGHTCLUB':
      namePlaceholder = "مثال: تذكرة دخول للديسكو VIP";
      featuresPlaceholder = "مثال: مشروب مجاني، دخول سريع، منطقة VIP";
      break;
    case 'INTERCITY':
      namePlaceholder = "مثال: رحلة من المنصورة إلى شرم الشيخ";
      featuresPlaceholder = "مثال: ميكروباص سياحي مكيف 14 راكب، واي فاي مجاني";
      break;
    case 'YACHT':
      namePlaceholder = "مثال: رحلة يخت خاصة في البحر الأحمر";
      featuresPlaceholder = "مثال: غداء بحري، أدوات غطس، مشروبات مجانية";
      break;
    case 'TRANSFER':
      namePlaceholder = "مثال: سيارة سيدان فاخرة";
      featuresPlaceholder = "مثال: مكيفة، سائق محترف، استقبال من المطار";
      break;
  }

  return (
    <div dir="rtl" className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8 mb-12">
      <h2 className="text-2xl font-bold text-[#0B3D91] mb-6">{title}</h2>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">اسم الخدمة</label>
          <input
            required
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
            placeholder={namePlaceholder}
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">وصف قصير (بطاقة العرض)</label>
          <textarea
            required
            rows={2}
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition resize-none"
            placeholder="يظهر في القائمة الخارجية للعميل..."
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">تفاصيل الخدمة الكاملة (معلومات الصفحة الداخلية)</label>
          <textarea
            rows={5}
            value={formData.details}
            onChange={(e) => setFormData({...formData, details: e.target.value})}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition resize-y"
            placeholder="اكتب هنا كل التفاصيل الممكنة عن الرحلة ليقرأها العميل عند فتح صفحة الخدمة..."
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">المميزات (مفصولة بفاصلة)</label>
          <input
            type="text"
            value={formData.features}
            onChange={(e) => setFormData({...formData, features: e.target.value})}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
            placeholder={featuresPlaceholder}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">السعر الأساسي ($)</label>
            <input
              required
              type="number"
              min="0"
              value={formData.price}
              onChange={(e) => setFormData({...formData, price: e.target.value})}
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
            />
          </div>
          {(type === 'TRANSFER' || type === 'INTERCITY' || type === 'YACHT') && (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">السعة (عدد الأشخاص)</label>
              <input
                type="number"
                min="1"
                value={formData.capacity}
                onChange={(e) => setFormData({...formData, capacity: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
              />
            </div>
          )}
        </div>

        {(type === 'INTERCITY' || type === 'TRANSFER') && (
          <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">من (نقطة الانطلاق)</label>
              <select
                value={formData.pickup}
                onChange={(e) => setFormData({...formData, pickup: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
              >
                <option value="">اختر مدينة الانطلاق</option>
                {uniquePickups.map((p, i) => <option key={i} value={p as string}>{p as string}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">إلى (الوجهة)</label>
              <select
                value={formData.dropoff}
                onChange={(e) => setFormData({...formData, dropoff: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
              >
                <option value="">اختر مدينة الوصول</option>
                {uniqueDropoffs.map((p, i) => <option key={i} value={p as string}>{p as string}</option>)}
              </select>
            </div>
          </div>
        )}

        {(type === 'TRANSFER' || type === 'INTERCITY') && (
          <div className="grid grid-cols-2 gap-4 border-t border-gray-100 pt-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">نوع السيارة</label>
              <input
                type="text"
                value={formData.vehicleType}
                onChange={(e) => setFormData({...formData, vehicleType: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
                placeholder="مثال: سيدان فاخرة"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">موديل السنة</label>
              <input
                type="text"
                value={formData.modelYear}
                onChange={(e) => setFormData({...formData, modelYear: e.target.value})}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
                placeholder="مثال: 2024"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">الصورة الرئيسية (URL أو رفع)</label>
          <div className="flex gap-4 items-center">
            <input
              type="text"
              value={formData.imageUrl}
              onChange={(e) => setFormData({...formData, imageUrl: e.target.value})}
              className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition text-left"
              dir="ltr"
              placeholder="https://..."
            />
            <div className="relative">
              <input 
                type="file" 
                accept="image/*" 
                onChange={handleImageUpload} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                disabled={uploadingImage}
              />
              <button 
                type="button" 
                className="bg-[#C5A059] text-white px-6 py-3 rounded-xl font-bold hover:bg-[#a08248] transition-colors whitespace-nowrap"
                disabled={uploadingImage}
              >
                {uploadingImage ? 'جاري الرفع...' : 'رفع صورة'}
              </button>
            </div>
          </div>
          {formData.imageUrl && (
            <div className="mt-4 h-48 rounded-xl overflow-hidden relative border border-gray-200">
              <img src={formData.imageUrl} alt="Preview" className="object-cover w-full h-full" />
            </div>
          )}
        </div>

        <div className="flex gap-4 pt-6 border-t border-gray-100">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-[#0B3D91] text-white py-4 rounded-xl font-bold hover:bg-[#082a63] transition-colors disabled:opacity-50 text-lg shadow-sm"
          >
            {loading ? 'جاري الحفظ...' : 'نشر الخدمة'}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="px-10 bg-gray-100 text-gray-700 py-4 rounded-xl font-bold hover:bg-gray-200 transition-colors text-lg"
          >
            إلغاء
          </button>
        </div>
      </form>
    </div>
  );
}
