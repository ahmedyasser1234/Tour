import { useTranslations } from 'next-intl';
import Link from 'next/link';

export default function CancelPage() {
  const t = useTranslations('dashboard');
  return (
    <div className="min-h-screen pt-32 pb-12 flex flex-col items-center justify-center bg-gray-50 px-4">
      <div className="bg-white p-8 md:p-12 rounded-3xl shadow-lg border border-gray-100 text-center max-w-lg w-full">
        <div className="w-24 h-24 bg-red-100 text-red-600 rounded-full flex items-center justify-center text-5xl mx-auto mb-6">
          ✕
        </div>
        <h1 className="text-3xl font-black text-gray-900 mb-4">تم إلغاء الدفع</h1>
        <p className="text-gray-500 mb-8 text-lg">
          لم يتم استكمال عملية الدفع. يمكنك محاولة الدفع مرة أخرى من لوحة التحكم الخاصة بك.
        </p>
        <Link href="/dashboard" className="px-8 py-4 bg-[#C5A059] text-white rounded-xl font-bold shadow hover:bg-[#b5952f] transition-colors inline-block w-full">
          العودة للوحة التحكم
        </Link>
      </div>
    </div>
  );
}
