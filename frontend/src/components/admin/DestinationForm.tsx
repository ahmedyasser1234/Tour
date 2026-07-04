'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

interface DestinationFormProps {
  initialData?: any;
  title: string;
}

export function DestinationForm({ initialData, title }: DestinationFormProps) {
  const [formData, setFormData] = useState({
    name: initialData?.name || '',
    description: initialData?.description || '',
    imageUrl: initialData?.imageUrl || '',
  });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [uploadingImage, setUploadingImage] = useState(false);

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

      if (!res.ok) throw new Error('Upload failed');
      const result = await res.json();
      setFormData(prev => ({ ...prev, imageUrl: result.url }));
    } catch (error) {
      console.error('Upload error:', error);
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
        ? `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/destinations/${initialData.id}`
        : `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/destinations`;
        
      const method = initialData ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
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
          <label className="block text-sm font-bold text-gray-700 mb-2">اسم المدينة / المعلم</label>
          <input
            required
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({...formData, name: e.target.value})}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition"
            placeholder="مثال: شرم الشيخ"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">وصف قصير</label>
          <textarea
            required
            rows={4}
            value={formData.description}
            onChange={(e) => setFormData({...formData, description: e.target.value})}
            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none transition resize-none"
            placeholder="معلومات عن المدينة..."
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">الصورة (URL أو رفع)</label>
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
            <div className="mt-4 h-32 rounded-xl overflow-hidden relative border border-gray-200">
              <img src={formData.imageUrl} alt="Preview" className="object-cover w-full h-full" />
            </div>
          )}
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
