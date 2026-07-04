import Image from "next/image";
import { getTranslations, getLocale } from "next-intl/server";

export default async function AboutPage() {
  const t = await getTranslations('aboutPage');
  const locale = await getLocale();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <main className="min-h-screen bg-white" dir={dir}>
      {/* Hero Section with Image Background */}
      <section className="relative h-[60vh] min-h-[400px] flex items-end overflow-hidden">
        <Image
          src="/hero-about.png"
          alt="About Sinai Luxury"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto px-8 pb-16 w-full">
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 drop-shadow-lg">{t('title')}</h1>
          <p className="text-xl text-gray-200 max-w-3xl drop-shadow">{t('subtitle')}</p>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-7xl mx-auto px-4 py-24 grid grid-cols-1 md:grid-cols-2 gap-16">
        <div>
          <h2 className="text-4xl font-bold text-[#111111] mb-6">{t('missionTitle')}</h2>
          <p className="text-gray-600 text-lg leading-relaxed mb-12">
            {t('missionText')}
          </p>
        </div>
        
        <div className="bg-gray-50 p-12 rounded-3xl border border-gray-100">
          <h2 className="text-3xl font-bold text-[#0B3D91] mb-8">{t('whyUsTitle')}</h2>
          <ul className="space-y-6">
            <li className="flex items-center gap-4 text-lg text-gray-700">
              <div className="w-12 h-12 bg-[#C5A059] rounded-full flex items-center justify-center text-white shrink-0">✨</div>
              {t('why1')}
            </li>
            <li className="flex items-center gap-4 text-lg text-gray-700">
              <div className="w-12 h-12 bg-[#C5A059] rounded-full flex items-center justify-center text-white shrink-0">🤝</div>
              {t('why2')}
            </li>
            <li className="flex items-center gap-4 text-lg text-gray-700">
              <div className="w-12 h-12 bg-[#C5A059] rounded-full flex items-center justify-center text-white shrink-0">🌍</div>
              {t('why3')}
            </li>
          </ul>
        </div>
      </section>
    </main>
  );
}
