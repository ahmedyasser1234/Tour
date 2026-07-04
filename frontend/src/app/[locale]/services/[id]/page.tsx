'use client';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Link } from '@/i18n/routing';

export default function ServiceDetailsPage() {
  const params = useParams();
  const locale = useLocale();
  const t = useTranslations('serviceDetails');
  const [service, setService] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/services/${params.id}?lang=${locale}`)
      .then(res => res.json())
      .then(data => {
        setService(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [params.id, locale]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-[#C5A059] font-bold text-xl">{t('loading')}</div>
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-red-500 font-bold text-xl">{t('notFound')}</div>
      </div>
    );
  }

  const features = service.features ? service.features.split(',').map((f: string) => f.trim()).filter((f: string) => f) : [];
  const isRtl = locale === 'ar';

  return (
    <div dir={isRtl ? "rtl" : "ltr"} className="bg-gray-50 min-h-screen pb-20">
      {/* Hero Image */}
      <div className="relative h-[50vh] min-h-[400px] w-full bg-[#0B3D91]">
        {service.imageUrl && (
          <img src={service.imageUrl} alt={service.name} className="w-full h-full object-cover opacity-80" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-end">
          <div className="container mx-auto px-6 pb-12">
            <span className="inline-block bg-[#C5A059] text-white px-4 py-1 rounded-full text-sm font-bold mb-4 shadow-lg">
              {service.type}
            </span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight drop-shadow-md">
              {service.name}
            </h1>
            <p className="text-lg text-gray-200 max-w-2xl drop-shadow">
              {service.description}
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 -mt-10 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-8">
            <div className="bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/50">
              <h2 className="text-2xl font-bold text-[#0B3D91] mb-6 border-b pb-4">{t('overview')}</h2>
              <div className="text-gray-700 leading-relaxed whitespace-pre-wrap text-lg">
                {service.details || t('noDetails')}
              </div>
            </div>

            {features.length > 0 && (
              <div className="bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/50">
                <h2 className="text-2xl font-bold text-[#0B3D91] mb-6 border-b pb-4">{t('includes')}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {features.map((feature: string, idx: number) => (
                    <div key={idx} className="flex items-center gap-3 text-gray-700 font-medium">
                      <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      {feature}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-3xl p-8 shadow-xl shadow-gray-200/50 sticky top-24">
              <div className="text-center border-b pb-6 mb-6">
                <p className="text-gray-500 mb-2">{t('priceStart')}</p>
                <div className="text-4xl font-black text-[#0B3D91]">
                  ${service.price} <span className="text-sm font-medium text-gray-400">{t('perService')}</span>
                </div>
              </div>

              {(service.capacity || service.vehicleType || service.modelYear) && (
                <div className="space-y-4 mb-8">
                  {service.capacity && (
                    <div className="flex justify-between items-center text-sm font-bold">
                      <span className="text-gray-500">{t('maxCapacity')}</span>
                      <span className="text-gray-900 bg-gray-100 px-3 py-1 rounded-lg">{service.capacity} {t('people')}</span>
                    </div>
                  )}
                  {service.vehicleType && (
                    <div className="flex justify-between items-center text-sm font-bold">
                      <span className="text-gray-500">{t('type')}</span>
                      <span className="text-gray-900 bg-gray-100 px-3 py-1 rounded-lg">{service.vehicleType}</span>
                    </div>
                  )}
                  {service.modelYear && (
                    <div className="flex justify-between items-center text-sm font-bold">
                      <span className="text-gray-500">{t('modelYear')}</span>
                      <span className="text-gray-900 bg-gray-100 px-3 py-1 rounded-lg">{service.modelYear}</span>
                    </div>
                  )}
                </div>
              )}

              <Link href={`/book?service=${service.id}`} className="block w-full bg-[#0B3D91] text-white text-center py-4 rounded-xl font-bold text-lg hover:bg-[#082a63] transition-colors shadow-lg hover:shadow-xl hover:-translate-y-1 transform duration-200">
                {t('bookNow')}
              </Link>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
