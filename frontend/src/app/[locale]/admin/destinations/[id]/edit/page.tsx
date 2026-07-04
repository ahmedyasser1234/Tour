'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { DestinationForm } from '@/components/admin/DestinationForm';

export default function EditDestinationPage() {
  const params = useParams();
  const router = useRouter();
  const [destination, setDestination] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/destinations/${params.id}`)
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => {
        setDestination(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        alert('المدينة غير موجودة');
        router.back();
      });
  }, [params.id, router]);

  if (loading) {
    return <div className="p-8 text-center text-[#C5A059] font-bold">جاري تحميل البيانات...</div>;
  }

  return (
    <div className="py-8">
      <DestinationForm title="تعديل المدينة" initialData={destination} />
    </div>
  );
}
