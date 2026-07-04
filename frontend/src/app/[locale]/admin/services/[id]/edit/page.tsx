'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ServiceForm } from '@/components/admin/ServiceForm';

export default function EditServicePage() {
  const params = useParams();
  const router = useRouter();
  const [service, setService] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/services/${params.id}`)
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => {
        setService(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        alert('الخدمة غير موجودة');
        router.back();
      });
  }, [params.id, router]);

  if (loading) {
    return <div className="p-8 text-center text-[#C5A059] font-bold">جاري تحميل البيانات...</div>;
  }

  return (
    <div className="py-8">
      <ServiceForm type={service.type} title="تعديل الخدمة" initialData={service} />
    </div>
  );
}
