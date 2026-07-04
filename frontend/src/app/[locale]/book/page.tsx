'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { useLocale } from 'next-intl';

export default function BookPage() {
  const searchParams = useSearchParams();
  const locale = useLocale();
  const initialServiceId = searchParams.get('service');
  
  const [step, setStep] = useState(initialServiceId ? 2 : 1);
  const [serviceDetails, setServiceDetails] = useState<any>(null);
  const [loading, setLoading] = useState(initialServiceId && initialServiceId !== 'custom' ? true : false);

  const [bookingData, setBookingData] = useState({
    serviceId: initialServiceId || '',
    tripScheduleId: searchParams.get('tripScheduleId') || '',
    date: searchParams.get('date') || '',
    time: searchParams.get('time') || '',
    passengers: Number(searchParams.get('passengers')) || 1,
    paymentMethod: '',
    pickup: searchParams.get('pickup') || '',
    dropoff: searchParams.get('dropoff') || '',
    transferType: searchParams.get('type') || ''
  });

  const exactPickup = searchParams.get('exactPickup') || '';
  const exactDropoff = searchParams.get('exactDropoff') || '';

  useEffect(() => {
    if (initialServiceId && initialServiceId !== 'custom') {
      fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/services/${initialServiceId}?lang=${locale}`)
        .then(res => res.json())
        .then(data => {
          setServiceDetails(data);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [initialServiceId, locale]);

  const nextStep = () => setStep((s) => Math.min(s + 1, 6));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setBookingData({ ...bookingData, [e.target.name]: e.target.value });
  };

  const handleBooking = async () => {
    try {
      const notesArray = [];
      if (bookingData.paymentMethod) notesArray.push(`Payment Method: ${bookingData.paymentMethod}`);
      if (exactPickup) notesArray.push(`Exact Pickup: ${exactPickup}`);
      if (exactDropoff) notesArray.push(`Exact Dropoff: ${exactDropoff}`);

      const payload: any = {
        date: bookingData.date,
        time: bookingData.time,
        passengers: bookingData.passengers,
        notes: notesArray.join(' | '),
        pickup: bookingData.pickup,
        dropoff: bookingData.dropoff,
        transferType: bookingData.transferType,
      };

      if (bookingData.serviceId && bookingData.serviceId !== 'custom') {
        payload.serviceId = parseInt(bookingData.serviceId);
      }
      if (bookingData.tripScheduleId) {
        payload.tripScheduleId = parseInt(bookingData.tripScheduleId);
      }

      const res = await fetch((process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') + '/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        alert(data.message || 'حدث خطأ أثناء الحجز. من فضلك تأكد من توفر مقاعد كافية.');
        return;
      }

      nextStep();
    } catch (error) {
      console.error('Error during booking:', error);
      nextStep(); // proceed anyway for prototype
    }
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 flex items-center justify-center">
        <div className="text-[#C5A059] font-bold text-xl">جاري تحميل بيانات الخدمة...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 pt-24 pb-12 px-4 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
        
        {/* Progress Bar */}
        <div className="flex justify-between mb-8 relative">
          <div className="absolute left-0 top-1/2 w-full h-1 bg-gray-200 -z-10 -translate-y-1/2"></div>
          <div className="absolute left-0 top-1/2 h-1 bg-[#0B3D91] -z-10 -translate-y-1/2 transition-all" style={{ width: `${((step - 1) / 5) * 100}%` }}></div>
          {[1, 2, 3, 4, 5, 6].map((s) => (
            <div key={s} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${step >= s ? 'bg-[#0B3D91] text-white' : 'bg-gray-200 text-gray-500'}`}>
              {s}
            </div>
          ))}
        </div>

        <div className="text-center mb-8">
          {serviceDetails && (
            <span className="inline-block bg-[#0B3D91]/10 text-[#0B3D91] px-4 py-1 rounded-full text-sm font-bold mb-3">
              {serviceDetails.type}
            </span>
          )}
          <h1 className="text-3xl font-bold text-[#0B3D91]">
            {serviceDetails ? `Booking: ${serviceDetails.name}` : (
              step === 1 ? "Select Service" :
              step === 2 ? "Choose Date" :
              step === 3 ? "Select Time" :
              step === 4 ? "Passenger Details" :
              step === 5 ? "Payment" :
              "Confirmation"
            )}
          </h1>
        </div>

        <div className="min-h-[200px]">
          {step === 1 && !serviceDetails && (
            <div className="flex flex-col gap-4">
              <label className="text-gray-700 font-semibold">Service ID</label>
              <input type="text" name="serviceId" value={bookingData.serviceId} onChange={handleChange} placeholder="Enter service ID (e.g. 1)" className="w-full p-4 border rounded-xl bg-gray-50" />
            </div>
          )}

          {step === 2 && (
            <div className="flex flex-col gap-4">
              <label className="text-gray-700 font-semibold">Select Date</label>
              <input type="date" name="date" value={bookingData.date} onChange={handleChange} className="w-full p-4 border rounded-xl bg-gray-50" />
            </div>
          )}

          {step === 3 && (
            <div className="flex flex-col gap-4">
              <label className="text-gray-700 font-semibold">Select Time</label>
              <input type="time" name="time" value={bookingData.time} onChange={handleChange} className="w-full p-4 border rounded-xl bg-gray-50" />
            </div>
          )}

          {step === 4 && (
            <div className="flex flex-col gap-4">
              <label className="text-gray-700 font-semibold">Number of Passengers</label>
              <input type="number" min="1" max={serviceDetails?.capacity || 100} name="passengers" value={bookingData.passengers} onChange={handleChange} className="w-full p-4 border rounded-xl bg-gray-50" />
              {serviceDetails?.capacity && (
                <p className="text-sm text-gray-500">Maximum capacity for this service is {serviceDetails.capacity} passengers.</p>
              )}
            </div>
          )}

          {step === 5 && (
            <div className="flex flex-col gap-4">
              <label className="text-gray-700 font-semibold">Payment Method</label>
              <select name="paymentMethod" value={bookingData.paymentMethod} onChange={handleChange} className="w-full p-4 border rounded-xl bg-gray-50">
                <option value="">Select payment method...</option>
                <option value="cash">Cash to Driver/Guide</option>
                <option value="stripe">Credit Card (Online)</option>
              </select>
            </div>
          )}

          {step === 6 && (
            <div className="text-center flex flex-col items-center justify-center gap-6">
              <div className="w-20 h-20 bg-green-100 text-green-500 rounded-full flex items-center justify-center text-4xl">
                ✓
              </div>
              <div>
                <h2 className="text-2xl font-bold text-[#111111]">Booking Confirmed!</h2>
                <p className="text-gray-500 mt-2">Your request has been successfully submitted.</p>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-between mt-12">
          {step > 1 && step < 6 ? (
            <button onClick={prevStep} className="px-6 py-3 rounded-xl border border-gray-300 font-semibold text-gray-600 hover:bg-gray-50">
              Back
            </button>
          ) : <div></div>}
          
          {step < 5 && (
            <button onClick={nextStep} disabled={step === 1 && !bookingData.serviceId} className="px-8 py-3 rounded-xl bg-[#0B3D91] text-white font-bold hover:bg-[#082a63] disabled:opacity-50">
              Continue
            </button>
          )}

          {step === 5 && (
            <button onClick={handleBooking} className="px-8 py-3 rounded-xl bg-[#C5A059] text-[#111111] font-bold hover:bg-[#b5952f]">
              Confirm Booking
            </button>
          )}
        </div>

      </div>
    </main>
  );
}
