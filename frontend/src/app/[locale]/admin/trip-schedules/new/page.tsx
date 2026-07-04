'use client';
import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export default function TripScheduleForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const driverId = searchParams.get('driverId');

  const [services, setServices] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    driverId: driverId ? parseInt(driverId) : '',
    serviceId: '',
    departureDays: '',
    departureTime: '',
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/services?type=INTERCITY')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setServices(data);
      })
      .catch(console.error);
  }, []);

  const handleDayToggle = (day: string) => {
    let daysArray = formData.departureDays ? formData.departureDays.split(',') : [];
    if (daysArray.includes(day)) {
      daysArray = daysArray.filter(d => d !== day);
    } else {
      daysArray.push(day);
    }
    setFormData({ ...formData, departureDays: daysArray.join(',') });
  };

  const daysOfWeek = [
    { id: 'Sat', label: 'السبت' },
    { id: 'Sun', label: 'الأحد' },
    { id: 'Mon', label: 'الإثنين' },
    { id: 'Tue', label: 'الثلاثاء' },
    { id: 'Wed', label: 'الأربعاء' },
    { id: 'Thu', label: 'الخميس' },
    { id: 'Fri', label: 'الجمعة' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.serviceId) return alert('الرجاء اختيار الرحلة');
    if (!formData.departureDays) return alert('الرجاء اختيار أيام العمل');

    setLoading(true);
    
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/trip-schedules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driverId: parseInt(formData.driverId.toString()),
          serviceId: parseInt(formData.serviceId.toString()),
          departureDays: formData.departureDays,
          departureTime: formData.departureTime
        })
      });
      if (!res.ok) throw new Error('Failed to save');
      router.push('/admin/drivers');
      router.refresh();
    } catch (error) {
      console.error(error);
      alert('حدث خطأ أثناء الحفظ');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir="rtl" className="max-w-2xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
      <h2 className="text-2xl font-bold text-[#0B3D91] mb-6">إضافة جدول عمل للسائق</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">المسار / الرحلة</label>
          <select required value={formData.serviceId} onChange={e => setFormData({...formData, serviceId: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none">
            <option value="">اختر مسار الرحلة...</option>
            {services.map(s => (
              <option key={s.id} value={s.id}>{s.name} ({s.pickup} ➔ {s.dropoff})</option>
            ))}
          </select>
        </div>
        
        <div className="col-span-2">
          <label className="block text-sm font-bold text-gray-700 mb-2">أيام العمل</label>
          <div className="flex flex-wrap gap-3">
            {daysOfWeek.map(day => (
              <label key={day.id} className="flex items-center gap-2 bg-gray-50 px-4 py-2 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-100 transition">
                <input
                  type="checkbox"
                  checked={formData.departureDays.includes(day.id)}
                  onChange={() => handleDayToggle(day.id)}
                  className="w-4 h-4 text-[#C5A059] rounded focus:ring-[#C5A059]"
                />
                <span className="text-sm font-bold text-gray-700">{day.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">وقت الانطلاق (ثابت)</label>
          <input required type="time" value={formData.departureTime} onChange={e => setFormData({...formData, departureTime: e.target.value})} className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#C5A059] outline-none" />
        </div>
        
        <button disabled={loading} className="w-full py-4 bg-[#C5A059] text-[#111111] rounded-xl font-bold hover:bg-[#a08248] transition-colors">
          {loading ? 'جاري الحفظ...' : 'حفظ الجدول'}
        </button>
      </form>
    </div>
  );
}
