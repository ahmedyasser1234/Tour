import Image from "next/image";
import { Link } from "@/i18n/routing";
import { getTranslations, getLocale } from "next-intl/server";

export default async function WaterSportsPage() {
  const locale = await getLocale();
  const t = await getTranslations('waterSportsPage');
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  let items: any[] = [];
  try {
    const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + `/services?type=WATER_SPORTS&lang=${locale}`, { cache: 'no-store' });
    if (res.ok) items = await res.json();
  } catch (error) {
    console.error('Failed to fetch water sports:', error);
  }

  return (
    <main className="min-h-screen bg-gray-50" dir={dir}>
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[420px] flex items-end overflow-hidden">
        <Image src="/hero-water-sports.png" alt="Water Sports" fill className="object-cover" priority />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto px-8 pb-16 w-full">
          <span className="inline-block bg-[#C5A059] text-white px-4 py-1 rounded-full text-sm font-bold mb-4">🌊 {t('badge')}</span>
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 drop-shadow-lg">{t('title')}</h1>
          <p className="text-xl text-gray-200 max-w-3xl drop-shadow">{t('subtitle')}</p>
        </div>
      </section>

      {/* Services Grid */}
      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {items.map((item: any) => (
            <div key={item.id} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden group flex flex-col">
              <div className="relative h-72">
                <Image src={item.imageUrl || '/water-sports.png'} alt={item.name} fill className="object-cover transition-transform duration-700 group-hover:scale-110" />
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-4 py-1 rounded-full text-sm font-bold text-[#0B3D91]">
                  {t('fun')}
                </div>
              </div>
              <div className="p-8 flex-1 flex flex-col justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-[#111111] mb-4">{item.name}</h2>
                  <p className="text-gray-500 mb-6 line-clamp-2">{item.description}</p>
                </div>
                <div className="flex items-center justify-between mt-auto">
                  <p className="text-3xl font-bold text-[#C5A059]">${item.price}</p>
                  <div className="flex gap-2">
                    <Link href={`/services/${item.id}`} className="bg-white border border-[#0B3D91] text-[#0B3D91] px-4 py-3 rounded-xl font-bold hover:bg-[#0B3D91] hover:text-white transition-colors text-center text-sm">
                      {t('viewDetails')}
                    </Link>
                    <Link href={`/book?service=${item.id}`} className="text-center text-sm bg-[#111111] text-white px-4 py-3 rounded-xl font-bold hover:bg-[#0B3D91] transition-colors">
                      {t('bookNow')}
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {items.length === 0 && (
            <p className="text-center text-gray-500 col-span-3 py-20 text-lg">{t('noItems')}</p>
          )}
        </div>
      </div>
    </main>
  );
}
