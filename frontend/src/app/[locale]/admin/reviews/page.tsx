'use client';
import { useEffect, useState } from 'react';

export default function AdminReviews() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/reviews')
      .then(res => res.json())
      .then(data => {
        setReviews(data);
        setLoading(false);
      })
      .catch(console.error);
  }, []);

  const deleteReview = async (id: number) => {
    if (!confirm('هل أنت متأكد من حذف هذا التقييم؟')) return;
    const token = localStorage.getItem('token');
    await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/reviews/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    setReviews(reviews.filter(r => r.id !== id));
  };

  const renderStars = (rating: number) => {
    return Array(5).fill(0).map((_, i) => (
      <svg key={i} className={`w-5 h-5 ${i < rating ? 'text-[#C5A059]' : 'text-gray-300'}`} fill="currentColor" viewBox="0 0 20 20">
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  if (loading) return <div className="p-8 text-center text-[#C5A059] font-bold">جاري تحميل التقييمات...</div>;

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#0B3D91] mb-8">إدارة التقييمات (Reviews)</h1>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        {reviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map(r => (
              <div key={r.id} className="p-6 border border-gray-100 rounded-xl bg-gray-50 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-gray-900">{r.user ? `${r.user.firstName} ${r.user.lastName}` : 'مستخدم مجهول'}</h3>
                    <p className="text-sm text-gray-500">{new Date(r.createdAt).toLocaleDateString('ar-EG')}</p>
                  </div>
                  <button onClick={() => deleteReview(r.id)} className="text-red-500 hover:text-red-700 bg-red-50 p-2 rounded-lg transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                  </button>
                </div>
                
                <div className="flex mb-3">
                  {renderStars(r.rating)}
                </div>
                
                <p className="text-gray-700 text-sm mb-4">{r.comment}</p>
                
                {r.service && (
                  <div className="pt-3 border-t border-gray-200">
                    <span className="text-xs font-bold text-[#0B3D91] bg-blue-50 px-2 py-1 rounded">
                      خدمة: {r.service.name}
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-500 font-bold py-12">لا توجد تقييمات حالياً.</p>
        )}
      </div>
    </div>
  );
}
