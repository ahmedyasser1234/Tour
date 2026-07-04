'use client';
import Image from "next/image";
import { useTranslations, useLocale } from "next-intl";
import { useState } from "react";

export default function ContactPage() {
  const t = useTranslations('contactPage');
  const tFooter = useTranslations('footer');
  const locale = useLocale();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus(t('sending'));
    try {
      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject: 'Contact Form Inquiry', message })
      });
      if (res.ok) {
        setStatus(t('sent'));
        setName(''); setEmail(''); setMessage('');
      } else {
        setStatus(t('failed'));
      }
    } catch (err) {
      setStatus(t('error'));
    }
  };

  return (
    <main className="min-h-screen bg-gray-50" dir={dir}>
      {/* Hero Section with Image Background */}
      <section className="relative h-[50vh] min-h-[350px] flex items-end overflow-hidden">
        <Image
          src="/hero-contact.png"
          alt="Contact Sinai Luxury"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <div className="relative z-10 max-w-7xl mx-auto px-8 pb-16 w-full">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">{t('title')}</h1>
          <p className="text-xl text-gray-200 max-w-2xl drop-shadow">{t('subtitle')}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          {/* Contact Form */}
          <div className="bg-white p-12 rounded-3xl shadow-xl border border-gray-100">
            {status && <div className="mb-6 p-4 rounded-lg bg-blue-50 text-[#0B3D91] font-semibold">{status}</div>}
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('formName')}</label>
                <input required value={name} onChange={e => setName(e.target.value)} type="text" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C5A059] focus:border-transparent outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('formEmail')}</label>
                <input required value={email} onChange={e => setEmail(e.target.value)} type="email" className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C5A059] focus:border-transparent outline-none transition-all" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{t('formMessage')}</label>
                <textarea required value={message} onChange={e => setMessage(e.target.value)} rows={5} className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#C5A059] focus:border-transparent outline-none transition-all"></textarea>
              </div>
              <button type="submit" className="w-full bg-[#0B3D91] text-white py-4 rounded-xl font-bold hover:bg-[#111111] transition-colors text-lg">
                {t('submit')}
              </button>
            </form>
          </div>

          {/* Contact Info */}
          <div className="flex flex-col justify-center space-y-12">
            <div>
              <h2 className="text-3xl font-bold text-[#111111] mb-8">{t('infoTitle')}</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#C5A059]/10 rounded-full flex items-center justify-center text-[#C5A059] shrink-0 text-xl">📍</div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{t('addressLabel')}</h3>
                    <p className="text-gray-600">{tFooter('address')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#C5A059]/10 rounded-full flex items-center justify-center text-[#C5A059] shrink-0 text-xl">📞</div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{t('phoneLabel')}</h3>
                    <p className="text-gray-600" dir="ltr">{tFooter('phone')}</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-[#C5A059]/10 rounded-full flex items-center justify-center text-[#C5A059] shrink-0 text-xl">✉️</div>
                  <div>
                    <h3 className="font-bold text-gray-900 mb-1">{t('emailLabel')}</h3>
                    <p className="text-gray-600">{tFooter('email')}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#C5A059] p-8 rounded-2xl text-[#111111]">
              <h3 className="text-xl font-bold mb-2">{t('supportTitle')}</h3>
              <p className="opacity-90">{t('hours')}</p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
