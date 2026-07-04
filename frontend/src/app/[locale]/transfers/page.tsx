import Image from "next/image";
import { Link } from "@/i18n/routing";
import { getTranslations, getLocale } from "next-intl/server";
import TransferSearchForm from "@/components/TransferSearchForm";

export default async function TransfersPage() {
  const locale = await getLocale();
  const t = await getTranslations('transfersPage');
  
  let items = [];
  try {
    const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + `/services?type=TRANSFER&lang=${locale}`, { cache: 'no-store' });
    if (res.ok) {
      items = await res.json();
    }
  } catch (error) {
    console.error('Failed to fetch transfers:', error);
  }

  return (
    <main className="min-h-screen bg-gray-50 pb-12">
      {/* Hero Section */}
      <section className="relative h-[60vh] flex flex-col items-center justify-center overflow-hidden px-4">
        <div className="absolute inset-0 bg-black/50 z-10" />
        <Image src="/suv.png" alt="Luxury Transfers" fill className="object-cover absolute inset-0 z-0" />
        
        <div className="relative z-20 text-center max-w-4xl mx-auto mt-16">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6">
            {t('title')}
          </h1>
          <p className="text-xl text-gray-200">
            {t('subtitle')}
          </p>
        </div>
      </section>

      {/* Booking Form and Dynamic List */}
      <div className="relative z-30 px-4">
        <TransferSearchForm initialCars={items} />
      </div>
    </main>
  );
}
