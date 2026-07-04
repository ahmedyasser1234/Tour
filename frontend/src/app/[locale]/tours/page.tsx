import { getLocale } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";

export default async function ToursPage() {
  const locale = await getLocale();
  let tours = [];
  try {
    const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + `/services?type=TOUR_SAFARI&lang=${locale}`, { cache: 'no-store' });
    if (res.ok) {
      tours = await res.json();
    }
  } catch (error) {
    console.error('Failed to fetch tours:', error);
  }

  return (
    <main className="min-h-screen bg-gray-50 pt-24 pb-12 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-[#0B3D91] mb-4">Safari & Land Tours</h1>
        <p className="text-gray-600 mb-12 text-lg">Discover the hidden gems of the Sinai desert.</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {tours.map((t: any) => (
            <div key={t.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
              <div className="relative h-64 w-full group">
                <Image src={t.imageUrl || '/safari.png'} alt={t.name} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="text-xl font-bold text-[#111111] mb-2">{t.name}</h2>
                  <p className="text-sm text-gray-500 mb-4">⏱️ {t.description?.split('-')[0] || 'Unknown Duration'}</p>
                  <p className="text-gray-600 mb-6">{t.description?.split('-')[1] || t.description}</p>
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <p className="text-3xl font-bold text-[#0B3D91]">${t.price}</p>
                  <div className="flex gap-2">
                    <Link href={`/services/${t.id}`} className="bg-white border border-[#C5A059] text-[#C5A059] px-4 py-2 rounded-xl font-bold hover:bg-[#C5A059] hover:text-white transition-colors text-center text-sm">
                      عرض التفاصيل
                    </Link>
                    <Link href={`/book?service=${t.id}`} className="bg-[#C5A059] text-[#111111] px-6 py-2 rounded-xl font-bold hover:bg-[#b5952f] transition-colors text-sm">
                      Book
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {tours.length === 0 && (
            <p className="text-center text-gray-500 col-span-3">No tours available at the moment.</p>
          )}
        </div>
      </div>
    </main>
  );
}
