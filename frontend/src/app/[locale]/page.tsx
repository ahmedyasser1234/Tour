import Image from "next/image";
import { Link } from "@/i18n/routing";
import { getTranslations, getLocale } from "next-intl/server";

export default async function Home() {
  const locale = await getLocale();
  const tHero = await getTranslations('hero');
  const tServices = await getTranslations('services');
  const tDestinations = await getTranslations('destinations');
  const tCta = await getTranslations('cta');
  const tHomeAbout = await getTranslations('homeAbout');
  const tHomeAboutNew = await getTranslations('homeAboutNew');
  const tHomeServices = await getTranslations('homeServices');
  const tHomeExperiences = await getTranslations('homeExperiences');
  const tHomeTestimonials = await getTranslations('homeTestimonials');
  const tHomeContact = await getTranslations('homeContact');

  let dbDestinations = [];
  try {
    const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + `/destinations?lang=${locale}`, { cache: 'no-store' });
    if (res.ok) {
      dbDestinations = await res.json();
    }
  } catch (error) {
    console.error('Failed to fetch destinations:', error);
  }

  return (
    <main className="min-h-screen bg-[#fdfcf9]">
      {/* Hero Section */}
      <section className="relative h-[85vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-black/40 z-10" />
        <Image src="/dahab.png" alt="Luxury Travel in South Sinai" fill className="object-cover absolute inset-0 z-0" />
        
        <div className="relative z-20 text-center px-4 max-w-4xl mx-auto mt-16">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 drop-shadow-2xl bg-gradient-to-r from-[#E8C881] via-[#FCEABB] to-[#A37B31] text-transparent bg-clip-text leading-normal pb-2" style={{ filter: 'drop-shadow(2px 4px 6px rgba(0,0,0,0.6))' }}>
            {tHero('title')}
          </h1>
          <div className="w-32 h-1.5 bg-[#C5A059] mx-auto mb-8 rounded-full shadow-lg"></div>
          <p className="text-2xl text-white font-medium mb-10 drop-shadow-md">
            {tHero('subtitle')}
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/book" className="bg-gradient-to-r from-[#E8C881] to-[#A37B31] text-white px-10 py-4 rounded-lg font-bold shadow-xl hover:opacity-90 transition-all text-lg border-b-4 border-black/20">
              {tHero('bookTransfer')}
            </Link>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section className="py-10 md:py-16 px-4 bg-white relative z-20">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 text-right">
            <h2 className="text-4xl font-bold mb-6 text-[#2b2b2b]">{tHomeAboutNew('title')}</h2>
            <div className="w-16 h-1.5 bg-[#C5A059] mb-6 rounded-full ml-auto"></div>
            <p className="text-gray-600 leading-relaxed text-lg mb-6 font-medium">
              {tHomeAboutNew('p1')}
            </p>
            <p className="text-gray-600 leading-relaxed text-lg mb-8 font-medium">
              {tHomeAboutNew('p2')}
            </p>
            <Link href="/about" className="inline-block bg-white text-[#C5A059] border-2 border-[#C5A059] px-8 py-3 rounded-lg font-bold hover:bg-[#C5A059] hover:text-white transition-all shadow-sm">
              {tHomeAboutNew('button')}
            </Link>
          </div>
          <div className="flex-1 w-full">
            <div className="relative h-96 w-full rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
              <Image src="/sharm.png" alt="About Sinai Luxury" fill className="object-cover transition-transform duration-700 hover:scale-105" />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Services Section */}
      <section className="py-10 md:py-16 px-4 max-w-6xl mx-auto relative z-30">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: tHomeServices('s1Title'), desc: tHomeServices('s1Desc'), href: '/transfers', img: '/suv.png', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg> },
            { title: tHomeServices('s2Title'), desc: tHomeServices('s2Desc'), href: '/safari', img: '/safari.png', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg> },
            { title: tHomeServices('s3Title'), desc: tHomeServices('s3Desc'), href: '/yacht', img: '/hero-bg.png', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v8l9-11h-7z"></path></svg> },
            { title: tHomeServices('s4Title'), desc: tHomeServices('s4Desc'), href: '/sea', img: '/sea.png', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg> },
            { title: tHomeServices('s5Title'), desc: tHomeServices('s5Desc'), href: '/dolphin', img: '/dolphin_show.png', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> },
            { title: tHomeServices('s6Title'), desc: tHomeServices('s6Desc'), href: '/nightlife', img: '/nightclub.png', icon: <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"></path></svg> }
          ].map((service, i) => (
            <Link href={service.href} key={i} className="group relative bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all flex flex-col border border-gray-100 mt-6 pb-6">
              <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-12 h-12 bg-[#fdfcf9] shadow-md border-2 border-[#C5A059] rounded-lg flex items-center justify-center text-[#C5A059] z-20">
                {service.icon}
              </div>
              <div className="relative h-48 w-full rounded-t-xl overflow-hidden border-b-4 border-[#C5A059]">
                <Image src={service.img} alt={service.title} fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
              </div>
              <div className="p-6 text-center flex-1">
                <h3 className="text-xl font-bold text-[#2b2b2b] mb-3">{service.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{service.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Experiences Section */}
      <section className="py-10 md:py-16 px-4 bg-[#fdfcf9]">
        <h2 className="text-3xl font-bold text-center mb-12 text-[#2b2b2b]">{tHomeExperiences('title')}</h2>
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="relative h-72 rounded-2xl overflow-hidden shadow-lg group border-2 border-[#C5A059]/30">
            <Image src="/sea.png" fill className="object-cover transition-transform duration-700 group-hover:scale-110" alt="Dive Ras Mohamed" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
            <div className="absolute bottom-0 w-full p-8 z-20 text-center">
              <h3 className="text-2xl font-bold text-white mb-2">{tHomeExperiences('e1Title')}</h3>
              <p className="text-gray-300 text-sm">{tHomeExperiences('e1Desc')}</p>
            </div>
          </div>
          <div className="relative h-72 rounded-2xl overflow-hidden shadow-lg group border-2 border-[#C5A059]/30">
            {/* Fallback to hero-bg if stargazing image doesn't exist */}
            <Image src="/hero-bg.png" fill className="object-cover transition-transform duration-700 group-hover:scale-110" alt="Desert Stargazing" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
            <div className="absolute bottom-0 w-full p-8 z-20 text-center">
              <h3 className="text-2xl font-bold text-white mb-2">{tHomeExperiences('e2Title')}</h3>
              <p className="text-gray-300 text-sm">{tHomeExperiences('e2Desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-10 md:py-16 px-4 bg-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-5 bg-[url('/hero-bg.png')] bg-cover bg-center" />
        <div className="max-w-6xl mx-auto relative z-10">
          <h2 className="text-3xl font-bold text-center mb-16 text-[#2b2b2b]">{tHomeTestimonials('title')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { text: tHomeTestimonials('t1Text'), name: tHomeTestimonials('t1Name'), role: tHomeTestimonials('t1Role') },
              { text: tHomeTestimonials('t2Text'), name: tHomeTestimonials('t2Name'), role: tHomeTestimonials('t2Role') }
            ].map((test, i) => (
              <div key={i} className="bg-[#fdfcf9] rounded-2xl shadow-md border border-[#C5A059]/40 p-8 text-center relative mt-8 hover:-translate-y-2 transition-transform">
                <div className="text-5xl text-[#C5A059] absolute -top-8 left-1/2 -translate-x-1/2 bg-white px-2 shadow-sm rounded-full w-14 h-14 flex items-center justify-center font-serif border border-[#C5A059]/20">❝</div>
                <p className="text-gray-600 italic mb-8 mt-4 font-medium leading-relaxed">"{test.text}"</p>
                <div className="flex flex-col items-center justify-center gap-2">
                  <div className="w-12 h-12 bg-gray-200 rounded-full overflow-hidden relative shadow-inner">
                    {/* Placeholder Avatar */}
                    <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"></path></svg>
                    </div>
                  </div>
                  <div className="text-center">
                    <h4 className="font-bold text-[#2b2b2b] text-sm">{test.name}</h4>
                    <span className="text-xs text-[#C5A059] font-semibold">{test.role}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-10 md:py-16 bg-[#fdfcf9] text-center px-4 border-t border-gray-100">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-bold mb-10 text-[#2b2b2b]">{tHomeContact('title')}</h2>
          <form className="flex flex-col gap-6 max-w-xl mx-auto bg-white p-8 rounded-2xl shadow-lg border border-[#C5A059]/20">
            <div className="flex flex-col md:flex-row gap-4">
              <input type="text" placeholder={tHomeContact('namePlaceholder')} className="flex-1 px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] bg-[#fdfcf9] text-right" />
              <input type="text" placeholder={tHomeContact('phonePlaceholder')} className="flex-1 px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:border-[#C5A059] focus:ring-1 focus:ring-[#C5A059] bg-[#fdfcf9] text-right" dir="rtl" />
            </div>
            <button type="button" className="bg-gradient-to-r from-[#E8C881] to-[#A37B31] text-white px-10 py-4 rounded-lg font-bold shadow-md hover:opacity-90 transition-all w-full md:w-1/2 mx-auto mt-2 text-lg border-b-4 border-black/20">
              {tHomeContact('submit')}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
