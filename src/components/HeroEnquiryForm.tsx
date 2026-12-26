import { CheckCircle2, MessageCircle } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { submitEnquiryToFirestore } from '../context/PricingContext';
import {
  BRAND,
  buildWhatsAppUrl,
  HOTEL_CATEGORY_OPTIONS,
  VEHICLE_OPTIONS,
} from '../data/voyajesData';

const DESTINATION_OPTIONS = [
  'Classic Kashmir (Srinagar, Gulmarg, Pahalgam, Sonamarg)',
  'Winter in Gulmarg Snow Escape',
  'Gurez Valley Escape',
  'Kashmir Honeymoon Retreat',
  'Pahalgam & Lidder Valley',
  'Sonamarg & Ladakh Overland',
  'Custom Kashmir / Ladakh Trip',
];

const SHORT_VEHICLE_LABELS: Record<string, string> = {
  'Sedan (Dzire/Etios) — up to 4 guests': 'Sedan / Dzire (4)',
  'Hyundai Creta — up to 4 guests': 'Hyundai Creta (4)',
  'Ertiga — up to 6 guests': 'Ertiga (6)',
  'Innova / Innova Crysta — up to 6 guests': 'Innova / Crysta (6)',
  'Tempo Traveller — 12 to 17 guests': 'Tempo (12–17)',
  'Not sure yet (recommend for me)': 'Recommend for me',
};

export default function HeroEnquiryForm() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [destination, setDestination] = useState(DESTINATION_OPTIONS[0]);
  const [hotelCategory, setHotelCategory] = useState<string>(HOTEL_CATEGORY_OPTIONS[0]);
  const [vehicle, setVehicle] = useState<string>(VEHICLE_OPTIONS[0]);
  const [travelDate, setTravelDate] = useState('');
  const [guests, setGuests] = useState('2');
  const [error, setError] = useState('');
  const [lastUrl, setLastUrl] = useState<string | null>(null);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Please enter your name and phone number.');
      return;
    }
    setError('');

    const message = [
      `*New Trip Enquiry — ${BRAND.name}*`,
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      `Destination: ${destination}`,
      `Hotel Category: ${hotelCategory}`,
      `Vehicle: ${vehicle}`,
      travelDate ? `Travel Date: ${travelDate}` : '',
      `Guests: ${guests.trim() || '2'}`,
    ]
      .filter(Boolean)
      .join('\n');

    const whatsappUrl = buildWhatsAppUrl(message);
    setLastUrl(whatsappUrl);

    // Quietly save a backup copy inside Admin Enquiries Inbox (Firestore)
    void submitEnquiryToFirestore({
      name: name.trim(),
      phone: phone.trim(),
      destination,
      hotelCategory,
      vehicle,
      travelDate: travelDate.trim(),
      guests: guests.trim() || '2',
      message: 'Quick enquiry from Home banner form',
      source: 'hero-form',
    });

    // Quietly back up to Netlify Forms without blocking WhatsApp
    try {
      const formBody = new URLSearchParams({
        'form-name': 'trip-enquiry',
        name: name.trim(),
        phone: phone.trim(),
        email: '',
        package: destination,
        hotelCategory,
        vehicle,
        travelDate: travelDate.trim(),
        guests: guests.trim() || '2',
        message: 'Quick enquiry from Home banner form',
      }).toString();

      void fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody,
        keepalive: true,
      }).catch(() => {});
    } catch {
      // Ignore background backup errors
    }

    try {
      const link = document.createElement('a');
      link.href = whatsappUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      // Fallback button shown below
    }
  };

  return (
    <div
      id="quick-enquiry"
      className="scroll-mt-28 w-full rounded-2xl bg-white/95 backdrop-blur-xs text-on-surface border border-white/80 shadow-xl p-5 sm:p-6"
    >
      <div className="mb-3.5 text-center sm:text-left">
        <h2 className="font-headline text-title-lg text-navy leading-snug">
          Quick Trip Enquiry
        </h2>
        <p className="font-body text-body-sm text-on-surface-variant">
          Get a custom quote directly on WhatsApp ({BRAND.phonePrimary})
        </p>
      </div>

      {lastUrl && (
        <div className="mb-3 rounded-xl bg-surface-container-low border border-success/40 p-3 flex flex-col gap-2">
          <p className="inline-flex items-center gap-1.5 font-label text-label-sm text-navy">
            <CheckCircle2 className="h-4 w-4 text-success shrink-0" aria-hidden="true" />
            <span>Opening WhatsApp with your details...</span>
          </p>
          <a
            href={lastUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gold text-navy px-4 py-1.5 font-label text-label-sm hover:bg-gold/90 transition-colors self-start"
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open WhatsApp Now</span>
          </a>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3" noValidate>
        <div className="flex flex-col gap-1">
          <label htmlFor="hero-name" className="font-label text-label-sm text-navy">
            Name *
          </label>
          <input
            id="hero-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className="w-full rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm text-on-surface focus:border-navy focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="hero-phone" className="font-label text-label-sm text-navy">
            Phone *
          </label>
          <input
            id="hero-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91-XXXXXXXXXX"
            className="w-full rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm text-on-surface tabular-nums focus:border-navy focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2 flex flex-col gap-1">
          <label htmlFor="hero-destination" className="font-label text-label-sm text-navy">
            Destination
          </label>
          <select
            id="hero-destination"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            className="w-full rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm text-on-surface focus:border-navy focus:outline-none"
          >
            {DESTINATION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="hero-hotel" className="font-label text-label-sm text-navy">
            Hotel category
          </label>
          <select
            id="hero-hotel"
            value={hotelCategory}
            onChange={(e) => setHotelCategory(e.target.value)}
            className="w-full rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm text-on-surface focus:border-navy focus:outline-none"
          >
            {HOTEL_CATEGORY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="hero-vehicle" className="font-label text-label-sm text-navy">
            Vehicle
          </label>
          <select
            id="hero-vehicle"
            value={vehicle}
            onChange={(e) => setVehicle(e.target.value)}
            className="w-full rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm text-on-surface focus:border-navy focus:outline-none"
          >
            {VEHICLE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {SHORT_VEHICLE_LABELS[opt] ?? opt}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="hero-date" className="font-label text-label-sm text-navy">
            Travel date
          </label>
          <input
            id="hero-date"
            type="date"
            value={travelDate}
            onChange={(e) => setTravelDate(e.target.value)}
            className="w-full rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm text-on-surface focus:border-navy focus:outline-none"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="hero-guests" className="font-label text-label-sm text-navy">
            Number of guests
          </label>
          <input
            id="hero-guests"
            type="number"
            min="1"
            max="40"
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className="w-full rounded-lg border border-outline-variant bg-white px-3 py-2 font-body text-body-sm text-on-surface tabular-nums focus:border-navy focus:outline-none"
          />
        </div>

        {error && (
          <p className="sm:col-span-2 font-body text-body-sm text-error" role="alert">
            {error}
          </p>
        )}

        <div className="sm:col-span-2 pt-1">
          <button
            type="submit"
            className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-5 py-2.5 font-label text-label-md shadow-xs hover:bg-gold/90 transition-colors cursor-pointer"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Send on WhatsApp</span>
          </button>
        </div>
      </form>
    </div>
  );
}
