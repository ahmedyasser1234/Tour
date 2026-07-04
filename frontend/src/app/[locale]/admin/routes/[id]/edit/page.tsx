'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { RouteForm } from '@/components/admin/RouteForm';

export default function EditRoutePage() {
  const params = useParams();
  const router = useRouter();
  const [route, setRoute] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/routes/${params.id}`)
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => {
        setRoute(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        alert('المسار غير موجود');
        router.back();
      });
  }, [params.id, router]);

  if (loading) {
    return <div className="p-8 text-center text-[#C5A059] font-bold">جاري تحميل البيانات...</div>;
  }

  return (
    <div className="py-8">
      <RouteForm title="تعديل المسار" initialData={route} />
    </div>
  );
}
