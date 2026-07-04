'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { useRouter } from '@/i18n/routing';

import Image from "next/image";

function translateLocation(rawString: string, locale: string) {
  if (!rawString) return '';
  const match = rawString.match(/^(.*?)\s*\((.*?)\)$/);
  if (!match) return rawString;
  
  const part1 = match[1].trim();
  const part2 = match[2].trim();
  
  const isPart1Arabic = /[\u0600-\u06FF]/.test(part1);
  const arabicStr = isPart1Arabic ? part1 : part2;
  const englishStr = isPart1Arabic ? part2 : part1;
  
  return locale === 'ar' ? arabicStr : englishStr;
}

export default function TransferSearchForm({ initialCars = [] }: { initialCars?: any[] }) {
  const t = useTranslations('transferForm');
  const locale = useLocale();
  const router = useRouter();

  const [type, setType] = useState<'local' | 'sinai' | 'intercity'>('local');
  const [cars, setCars] = useState<any[]>(initialCars);
  const [intercityCars, setIntercityCars] = useState<any[]>([]);
  const [routes, setRoutes] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    pickup: '',
    dropoff: '',
    exactPickup: '',
    exactDropoff: '',
    date: '',
    time: '',
    passengers: 1,
    carId: ''
  });

  useEffect(() => {
    if (initialCars.length === 0) {
      fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + `/services?type=TRANSFER&lang=${locale}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) setCars(data);
        })
        .catch(err => console.error(err));
    }

    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + `/services?type=INTERCITY&lang=${locale}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setIntercityCars(data);
      })
      .catch(err => console.error(err));
    
    fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + `/routes?lang=${locale}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setRoutes(data);
      })
      .catch(err => console.error(err));
  }, [initialCars, locale]);

  const activeCategory = type === 'local' ? 'SHARM' : type === 'sinai' ? 'SINAI' : 'INTERCITY';
  const filteredRoutes = activeCategory ? routes.filter(r => r.category === activeCategory) : [];
  
  let displaySchedules: any[] = [];
  if (type === 'intercity') {
    intercityCars.forEach((service: any) => {
      if (service.schedules && service.schedules.length > 0) {
        service.schedules.forEach((schedule: any) => {
          displaySchedules.push({
            ...service,
            tripScheduleId: schedule.id,
            departureDays: schedule.departureDays,
            departureTime: schedule.departureTime,
            driverName: schedule.driver?.name,
            driverImage: schedule.driver?.imageUrl,
            uniqueKey: `schedule-${schedule.id}`
          });
        });
      }
    });
  }
  const displayCars = type === 'intercity' ? displaySchedules : cars;

  const uniquePickups = Array.from(new Set(filteredRoutes.map(r => r.pickup)));
  const uniqueDropoffs = Array.from(new Set(filteredRoutes.filter(r => !formData.pickup || r.pickup === formData.pickup).map(r => r.dropoff)));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    let newFormData = { ...formData, [e.target.name]: e.target.value };
    
    // Auto-fill logic for INTERCITY
    if (activeCategory === 'INTERCITY' && e.target.name === 'pickup') {
      const sharmString = "شرم الشيخ (Sharm El Sheikh)";
      if (e.target.value !== sharmString) {
        newFormData.dropoff = sharmString;
      } else {
        newFormData.dropoff = "";
      }
    }
    
    // Auto-fill time if route has a fixed time
    if (e.target.name === 'pickup' || e.target.name === 'dropoff') {
       const pickup = e.target.name === 'pickup' ? e.target.value : formData.pickup;
       const dropoff = e.target.name === 'dropoff' ? e.target.value : formData.dropoff;
       const matchingRoute = filteredRoutes.find(r => r.pickup === pickup && r.dropoff === dropoff);
       if (matchingRoute && matchingRoute.time) {
         newFormData.time = matchingRoute.time;
       }
    }

    setFormData(newFormData);
  };

  const handleTabChange = (newType: 'local' | 'sinai' | 'intercity') => {
    setType(newType);
    setFormData({ ...formData, pickup: '', dropoff: '', exactPickup: '', exactDropoff: '' }); // reset selection when changing tabs
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Build query params to pass to the booking page
    const params = new URLSearchParams({
      service: formData.carId || 'custom',
      type,
      pickup: formData.pickup,
      dropoff: formData.dropoff,
      exactPickup: formData.exactPickup,
      exactDropoff: formData.exactDropoff,
      date: formData.date,
      time: formData.time,
      passengers: formData.passengers.toString()
    });
    router.push(`/book?${params.toString()}`);
  };

  return (
    <>
    <div className="w-full max-w-7xl mx-auto bg-white/95 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl p-6 md:p-8 mt-[-80px] relative z-20 border border-gray-100">
      
      {/* Tabs */}
      <div className="flex gap-6 mb-8 border-b border-gray-100 pb-4 overflow-x-auto whitespace-nowrap">
        <button
          onClick={() => handleTabChange('local')}
          className={`pb-2 px-2 text-lg font-bold transition-all relative ${
            type === 'local' ? 'text-[#C5A059]' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          {t('local')}
          {type === 'local' && (
            <span className="absolute bottom-[-17px] left-0 w-full h-1 bg-[#C5A059] rounded-t-lg transition-all" />
          )}
        </button>
        <button
          onClick={() => handleTabChange('sinai')}
          className={`pb-2 px-2 text-lg font-bold transition-all relative ${
            type === 'sinai' ? 'text-[#C5A059]' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          {t('sinai')}
          {type === 'sinai' && (
            <span className="absolute bottom-[-17px] left-0 w-full h-1 bg-[#C5A059] rounded-t-lg transition-all" />
          )}
        </button>
        <button
          onClick={() => handleTabChange('intercity')}
          className={`pb-2 px-2 text-lg font-bold transition-all relative ${
            type === 'intercity' ? 'text-[#C5A059]' : 'text-gray-400 hover:text-gray-600'
          }`}
        >
          {t('intercity')}
          {type === 'intercity' && (
            <span className="absolute bottom-[-17px] left-0 w-full h-1 bg-[#C5A059] rounded-t-lg transition-all" />
          )}
        </button>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col gap-6">
        
        {/* Row 1: Zones, Date, Time */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
          {/* Pickup Zone */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              {type === 'local' || type === 'sinai' ? t('pickupLabelLocal') : t('fromGov')}
            </label>
            <select
              name="pickup"
              required
              value={formData.pickup}
              onChange={handleChange}
              className="w-full p-3 bg-transparent border-b-2 border-gray-200 focus:border-[#C5A059] focus:outline-none transition-all text-gray-800 font-medium"
            >
              <option value="" disabled>{t('choosePickup')}</option>
              {uniquePickups
                .sort((a, b) => translateLocation(a as string, locale).localeCompare(translateLocation(b as string, locale)))
                .map((p, i) => <option key={i} value={p as string}>{translateLocation(p as string, locale)}</option>)}
            </select>
          </div>

          {/* Dropoff Zone */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              {type === 'local' || type === 'sinai' ? t('dropoffLabelLocal') : t('toCity')}
            </label>
            <select
              name="dropoff"
              required
              value={formData.dropoff}
              onChange={handleChange}
              disabled={activeCategory === 'INTERCITY' && formData.pickup && formData.pickup !== "شرم الشيخ (Sharm El Sheikh)" ? true : false}
              className="w-full p-3 bg-transparent border-b-2 border-gray-200 focus:border-[#C5A059] focus:outline-none transition-all text-gray-800 font-medium disabled:opacity-50"
            >
              <option value="" disabled>{t('chooseDropoff')}</option>
              {uniqueDropoffs
                .sort((a, b) => translateLocation(a as string, locale).localeCompare(translateLocation(b as string, locale)))
                .map((d, i) => <option key={i} value={d as string}>{translateLocation(d as string, locale)}</option>)}
            </select>
          </div>

          {/* Date */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('date')}</label>
            <input
              type="date"
              name="date"
              required
              value={formData.date}
              onChange={handleChange}
              className="w-full p-3 bg-transparent border-b-2 border-gray-200 focus:border-[#C5A059] focus:outline-none transition-all text-gray-800 font-medium"
            />
          </div>

          {/* Time */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('time')}</label>
            <input
              type="time"
              name="time"
              required
              value={formData.time}
              onChange={handleChange}
              disabled={activeCategory === 'INTERCITY' && filteredRoutes.find(r => r.pickup === formData.pickup && r.dropoff === formData.dropoff)?.time ? true : false}
              className="w-full p-3 bg-transparent border-b-2 border-gray-200 focus:border-[#C5A059] focus:outline-none transition-all text-gray-800 font-medium disabled:opacity-50"
            />
          </div>
        </div>

        {/* Row 2: Exact Locations, Car Type, Search Button */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end mt-4">
          
          {/* Exact Pickup */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('exactPickupLabel')}</label>
            <input
              type="text"
              name="exactPickup"
              required
              value={formData.exactPickup}
              onChange={handleChange}
              placeholder={t('exactPickupPlaceholder')}
              className="w-full p-3 bg-transparent border-b-2 border-gray-200 focus:border-[#C5A059] focus:outline-none transition-all text-gray-800 font-medium"
            />
          </div>

          {/* Exact Dropoff */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('exactDropoffLabel')}</label>
            <input
              type="text"
              name="exactDropoff"
              required
              value={formData.exactDropoff}
              onChange={handleChange}
              placeholder={t('exactDropoffPlaceholder')}
              className="w-full p-3 bg-transparent border-b-2 border-gray-200 focus:border-[#C5A059] focus:outline-none transition-all text-gray-800 font-medium"
            />
          </div>

          {/* Car Type */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t('carType')}</label>
            <select
              name="carId"
              value={formData.carId}
              onChange={handleChange}
              className="w-full p-3 bg-transparent border-b-2 border-gray-200 focus:border-[#C5A059] focus:outline-none transition-all text-gray-800 font-medium"
            >
              <option value="">-- {t('carType')} --</option>
              {displayCars.map(car => (
                <option key={car.id} value={car.id}>
                  {car.name} {car.capacity ? `(${t('upTo')} ${car.capacity} ${t('passengersText')})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Search Button */}
          <div className="flex flex-col gap-2">
            <button
              type="submit"
              className="w-full h-[50px] bg-black text-white hover:bg-[#C5A059] font-bold text-lg rounded-xl transition-all duration-300 shadow-md flex items-center justify-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
              </svg>
              {t('search')}
            </button>
          </div>
        </div>

      </form>
    </div>

    {/* Cars Grid */}
    <div className="max-w-7xl mx-auto mt-20 px-4 w-full">
      <h2 className="text-4xl font-bold text-[#111111] mb-12 text-center relative inline-block left-1/2 -translate-x-1/2">
        {formData.carId 
          ? `${t('selectedCar')} ${displayCars.find(c => c.id.toString() === formData.carId)?.name || ''}`
          : t('availableCars')}
        <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-16 h-1 bg-[#C5A059] rounded-full"></div>
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {(formData.carId ? displayCars.filter(c => c.id.toString() === formData.carId) : displayCars)
          .filter(item => {
            if (type === 'intercity' && formData.date && item.departureDays) {
              const dayMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
              const selectedDay = dayMap[new Date(formData.date).getDay()];
              if (!item.departureDays.includes(selectedDay)) return false;
            }
            if (type === 'intercity' && formData.pickup && item.pickup && item.pickup !== formData.pickup) return false;
            if (type === 'intercity' && formData.dropoff && item.dropoff && item.dropoff !== formData.dropoff) return false;
            return true;
          })
          .map((item) => {
          const uniqueKey = item.uniqueKey || item.id;
          const images = [];
          if (item.imageUrl) images.push(item.imageUrl);
          if (item.gallery) {
            images.push(...item.gallery.split(',').map((u: string) => u.trim()));
          }
          const primaryImage = images.length > 0 ? images[0] : "/suv.png";
          
          let displayPrice = item.price;
          if ((type === 'local' || type === 'sinai') && formData.pickup && formData.dropoff) {
            const currentRoute = routes.find(r => r.pickup === formData.pickup && r.dropoff === formData.dropoff && r.category === activeCategory);
            if (currentRoute) {
              displayPrice = currentRoute.price + item.price;
            }
          }

          return (
            <div key={uniqueKey} className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.05)] hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] transition-all duration-500 overflow-hidden flex flex-col group border border-gray-100">
              {/* Image Section */}
              <div className="relative h-56 w-full overflow-hidden">
                <Image src={primaryImage} alt={item.name} fill unoptimized className="object-cover transition-transform duration-1000 group-hover:scale-110" />
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center z-10">
                   <button onClick={() => router.push(`/book?service=${item.id}${item.tripScheduleId ? '&tripScheduleId=' + item.tripScheduleId : ''}&type=${type}&pickup=${formData.pickup}&dropoff=${formData.dropoff}`)} className="bg-[#C5A059] text-white px-8 py-3 rounded-full font-bold transform translate-y-4 group-hover:translate-y-0 transition-all duration-500 shadow-xl hover:bg-[#b08d4f]">
                     {t('bookNow')}
                   </button>
                </div>
                
                {/* Price Tag */}
                <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm text-white px-4 py-2 rounded-xl font-bold z-20 shadow-md border border-white/10">
                   <span className="text-xl">${displayPrice}</span>
                </div>
              </div>
              
              {/* Details Section */}
              <div className="p-6 flex-1 flex flex-col justify-between">
                 <h3 className="text-xl font-bold text-[#111111] mb-5 group-hover:text-[#C5A059] transition-colors line-clamp-1" title={item.name}>{item.name}</h3>
                 
                 <div className="grid grid-cols-2 gap-4 text-gray-600 text-sm font-medium mb-6">
                    <div className="flex items-center gap-2">
                       <svg className="w-5 h-5 text-[#C5A059]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
                       {item.capacity ? `${item.capacity} ${t('passengersText')}` : '4'}
                    </div>
                    <div className="flex items-center gap-2 line-clamp-1" title={item.vehicleType || item.description || t('transferCar')}>
                       <svg className="w-5 h-5 text-[#C5A059]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                       {item.vehicleType || t('transferCar')}
                    </div>
                    {item.modelYear && (
                      <div className="flex items-center gap-2">
                         <svg className="w-5 h-5 text-[#C5A059]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
                         {item.modelYear}
                      </div>
                    )}
                    {item.driverName && (
                      <div className="flex items-center gap-2 text-xs truncate" title={item.driverName}>
                         {item.driverImage ? (
                            <img src={item.driverImage} alt={item.driverName} className="w-5 h-5 rounded-full object-cover" />
                         ) : '👨‍✈️'}
                         {item.driverName}
                      </div>
                    )}
                    {item.departureTime && (
                      <div className="flex items-center gap-2 col-span-2 text-[#0B3D91] font-bold bg-[#0B3D91]/5 p-2 rounded-lg mt-2">
                        <svg className="w-5 h-5 text-[#0B3D91]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                        {item.departureTime}
                      </div>
                    )}
                 </div>
                 
                 <div className="pt-4 border-t border-gray-100 flex justify-between items-center mt-auto">
                   <button onClick={() => router.push(`/services/${item.id}`)} className="text-[#0B3D91] font-bold hover:text-[#C5A059] transition-colors flex items-center gap-1 group/btn">
                     {t('viewDetails')}
                     <svg className="w-4 h-4 transform transition-transform group-hover/btn:translate-x-1 rtl:group-hover/btn:-translate-x-1 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path></svg>
                   </button>
                 </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
    </>
  );
}
