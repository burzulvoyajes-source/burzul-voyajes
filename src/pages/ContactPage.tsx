import { CheckCircle2, ExternalLink, Mail, MapPin, MessageCircle, Phone, QrCode } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import PageMeta from '../components/PageMeta';
import SafeImage from '../components/SafeImage';
import SocialLinks from '../components/SocialLinks';
import { submitEnquiryToFirestore } from '../context/PricingContext';
import {
  BRAND,
  buildWhatsAppUrl,
  HOTEL_CATEGORY_OPTIONS,
  IMAGES,
  PACKAGES,
  VEHICLE_OPTIONS,
} from '../data/voyajesData';

interface SavedEnquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  packageTitle: string;
  hotelCategory?: string;
  vehicle?: string;
  travelDate: string;
  guests: string;
  message: string;
  createdAt: string;
}

const STORAGE_KEY = 'burzul_voyajes_enquiries';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialSlug = searchParams.get('package') ?? '';
  const initialPkg = PACKAGES.find((p) => p.slug === initialSlug);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedPackage, setSelectedPackage] = useState(
    initialPkg ? initialPkg.title : PACKAGES[0].title,
  );
  const [hotelCategory, setHotelCategory] = useState<string>(HOTEL_CATEGORY_OPTIONS[0]);
  const [vehicle, setVehicle] = useState<string>(VEHICLE_OPTIONS[0]);
  const [travelDate, setTravelDate] = useState('');
  const [guests, setGuests] = useState('2');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState<SavedEnquiry | null>(null);
  const [savedEnquiries, setSavedEnquiries] = useState<SavedEnquiry[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setSavedEnquiries(parsed);
      }
    } catch {
      // Ignore storage read errors
    }
  }, []);

  useEffect(() => {
    if (initialPkg) {
      setSelectedPackage(initialPkg.title);
    }
  }, [initialPkg]);

  const buildSubmittedWhatsAppText = (entry: SavedEnquiry) =>
    [
      `*New Trip Enquiry — ${BRAND.name}*`,
      `Package: ${entry.packageTitle}`,
      entry.hotelCategory ? `Hotel Category: ${entry.hotelCategory}` : '',
      entry.vehicle ? `Vehicle: ${entry.vehicle}` : '',
      `Name: ${entry.name}`,
      `Phone: ${entry.phone}`,
      entry.email ? `Email: ${entry.email}` : '',
      entry.travelDate ? `Travel Date: ${entry.travelDate}` : '',
      `Guests: ${entry.guests}`,
      entry.message ? `Notes: ${entry.message}` : '',
    ]
      .filter(Boolean)
      .join('\n');

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Please enter your name and phone or WhatsApp number.');
      return;
    }
    setError('');
    setSubmitting(true);

    const entry: SavedEnquiry = {
      id: `${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      packageTitle: selectedPackage,
      hotelCategory,
      vehicle,
      travelDate: travelDate.trim(),
      guests: guests.trim() || '2',
      message: message.trim(),
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    };

    const whatsappUrl = buildWhatsAppUrl(buildSubmittedWhatsAppText(entry));

    // Quietly save a backup copy inside Admin Enquiries Inbox (Firestore)
    void submitEnquiryToFirestore({
      name: entry.name,
      phone: entry.phone,
      email: entry.email,
      destination: entry.packageTitle,
      hotelCategory,
      vehicle,
      travelDate: entry.travelDate,
      guests: entry.guests,
      message: entry.message,
      source: 'contact-form',
    });

    // Quietly back up the enquiry to Netlify Forms without blocking WhatsApp
    try {
      const formBody = new URLSearchParams({
        'form-name': 'trip-enquiry',
        name: entry.name,
        phone: entry.phone,
        email: entry.email,
        package: entry.packageTitle,
        hotelCategory,
        vehicle,
        travelDate: entry.travelDate,
        guests: entry.guests,
        message: entry.message,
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

    const updated = [entry, ...savedEnquiries].slice(0, 5);
    setSavedEnquiries(updated);
    setSubmitted(entry);

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage write errors
    }

    setMessage('');
    setSubmitting(false);

    // Open WhatsApp immediately in a new tab using a synchronous anchor click
    try {
      const link = document.createElement('a');
      link.href = whatsappUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      // Confirmation card below also shows a direct WhatsApp button
    }
  };

  return (
    <main className="flex-1">
      <PageMeta
        title="Contact Burzul Voyajes — Srinagar Desk & WhatsApp"
        description="Contact Burzul Voyajes in Saidpora Eidgah, Srinagar via WhatsApp, phone, email, or our trip enquiry form. View our Google Maps office location."
      />
      {/* Banner */}
      <section className="relative bg-navy text-white overflow-hidden">
        <SafeImage
          src={IMAGES.kashmirLake}
          alt="Contact Burzul Voyajes Srinagar Desk"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-navy/75" />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6 py-12 md:py-16 flex flex-col items-center text-center gap-3">
          <span className="rounded-full bg-gold text-navy px-3 py-1 font-label text-label-sm">
            {BRAND.topBarText}
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white">
            {BRAND.deskHeading}
          </h1>
          <p className="font-body text-body-md text-white/90 max-w-xl">
            Call, email, message on WhatsApp, or share your travel dates below for a customised
            quote.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 md:px-6 py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Direct Contact Details */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-xl bg-white border border-outline-variant/70 p-5 flex flex-col gap-3">
            <div className="flex items-center gap-3 pb-2 border-b border-outline-variant/40">
              <img
                src={BRAND.logo}
                alt={BRAND.logoAlt}
                className="h-14 w-auto object-contain shrink-0"
              />
              <div>
                <h2 className="font-title text-title-lg text-navy">Direct Contact</h2>
                <p className="font-body text-body-sm text-on-surface-variant">{BRAND.name}</p>
              </div>
            </div>
            <p className="inline-flex items-start gap-2.5 font-body text-body-md text-on-surface-variant">
              <MapPin className="h-5 w-5 text-navy shrink-0 mt-0.5" aria-hidden="true" />
              <span>{BRAND.address}</span>
            </p>
            <a
              href={BRAND.phonePrimaryHref}
              className="inline-flex items-center gap-2.5 font-body text-body-md text-navy hover:text-royal-blue tabular-nums"
            >
              <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{BRAND.phonePrimary}</span>
            </a>
            <a
              href={BRAND.phoneSecondaryHref}
              className="inline-flex items-center gap-2.5 font-body text-body-md text-navy hover:text-royal-blue tabular-nums"
            >
              <Phone className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{BRAND.phoneSecondary}</span>
            </a>
            <a
              href={BRAND.emailHref}
              className="inline-flex items-center gap-2.5 font-body text-body-md text-navy hover:text-royal-blue"
            >
              <Mail className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{BRAND.email}</span>
            </a>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <a
                href={BRAND.phonePrimaryHref}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-navy text-white px-4 py-3 font-label text-label-md hover:bg-royal-blue transition-colors"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>Call Desk</span>
              </a>
              <a
                href={buildWhatsAppUrl(
                  `Hi Burzul Voyajes, I would like details for ${selectedPackage}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] inline-flex items-center justify-center rounded-full bg-gold text-navy px-4 py-3 font-label text-label-md hover:bg-gold/90 transition-colors"
              >
                WhatsApp
              </a>
            </div>
            <div className="pt-2 border-t border-outline-variant/40">
              <p className="font-label text-label-sm text-navy mb-2">Connect With Us</p>
              <SocialLinks variant="light" />
            </div>
          </div>

          {/* Payment QR Quick Card */}
          <div className="rounded-xl bg-white border border-outline-variant/70 p-5 flex items-center gap-4">
            <img
              src={BRAND.paymentQrImage}
              alt="Burzul Voyajes UPI QR preview"
              className="h-20 w-20 object-contain rounded-lg border border-outline-variant/50 shrink-0"
            />
            <div className="flex flex-col gap-1.5">
              <h3 className="font-title text-title-md text-navy">Pay Booking Advance</h3>
              <p className="font-body text-body-sm text-on-surface-variant">
                Scan our official UPI QR after confirming your quote.
              </p>
              <Link
                to="/payments"
                className="inline-flex items-center gap-1.5 font-label text-label-sm text-navy hover:text-royal-blue"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                <span>Open UPI Payment QR</span>
              </Link>
            </div>
          </div>

          <div className="rounded-xl bg-surface-container-low border border-outline-variant/60 p-5 flex flex-col gap-1.5">
            <h3 className="font-title text-title-md text-navy">Proprietor</h3>
            <p className="font-body text-body-md text-on-surface-variant">{BRAND.proprietor}</p>
            <p className="font-body text-body-sm text-on-surface-variant">
              Burzul Voyajes — Srinagar, Kashmir
            </p>
          </div>
        </div>

        {/* Enquiry Form */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="rounded-xl bg-white border border-outline-variant/70 p-5 md:p-7">
            <h2 className="font-headline text-headline-md text-navy mb-1">Send a Trip Enquiry</h2>
            <p className="font-body text-body-sm text-on-surface-variant mb-6">
              Fill in your trip details and send them directly to Burzul Voyajes on WhatsApp (
              {BRAND.phonePrimary}) with your message prefilled.
            </p>

            {submitted && (
              <div className="mb-6 rounded-xl bg-surface-container-low border border-success/40 p-4 flex flex-col gap-3">
                <div className="flex items-start gap-2.5 text-success">
                  <CheckCircle2 className="h-5 w-5 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-label text-label-md text-navy">
                      Opening WhatsApp for {submitted.name}
                    </p>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      Tap Send inside WhatsApp to deliver your enquiry to {BRAND.phonePrimary}. If
                      WhatsApp didn&apos;t open automatically, tap the button below.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <a
                    href={buildWhatsAppUrl(buildSubmittedWhatsAppText(submitted))}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-5 py-2.5 font-label text-label-md hover:bg-gold/90 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Open WhatsApp Now</span>
                  </a>
                  <Link
                    to="/payments"
                    className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-outline-variant bg-white text-navy px-5 py-2.5 font-label text-label-md hover:bg-soft-slate transition-colors"
                  >
                    UPI Payment QR
                  </Link>
                </div>
              </div>
            )}

            <form
              name="trip-enquiry"
              method="POST"
              data-netlify="true"
              netlify-honeypot="bot-field"
              onSubmit={handleSubmit}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              noValidate
            >
              <input type="hidden" name="form-name" value="trip-enquiry" />
              <input type="hidden" name="bot-field" />
              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-name" className="font-label text-label-md text-navy">
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="rounded-lg border border-outline-variant bg-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-navy focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-phone" className="font-label text-label-md text-navy">
                  Phone / WhatsApp *
                </label>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91-XXXXXXXXXX"
                  className="rounded-lg border border-outline-variant bg-white px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums focus:border-navy focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-email" className="font-label text-label-md text-navy">
                  Email (optional)
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="rounded-lg border border-outline-variant bg-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-navy focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-package" className="font-label text-label-md text-navy">
                  Package
                </label>
                <select
                  id="contact-package"
                  name="package"
                  value={selectedPackage}
                  onChange={(e) => setSelectedPackage(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-navy focus:outline-none"
                >
                  {PACKAGES.map((pkg) => (
                    <option key={pkg.slug} value={pkg.title}>
                      {pkg.title}
                    </option>
                  ))}
                  <option value="Custom Kashmir / Ladakh Trip">
                    Custom Kashmir / Ladakh Trip
                  </option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-hotel" className="font-label text-label-md text-navy">
                  Hotel category
                </label>
                <select
                  id="contact-hotel"
                  name="hotelCategory"
                  value={hotelCategory}
                  onChange={(e) => setHotelCategory(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-navy focus:outline-none"
                >
                  {HOTEL_CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-vehicle" className="font-label text-label-md text-navy">
                  Vehicle
                </label>
                <select
                  id="contact-vehicle"
                  name="vehicle"
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-navy focus:outline-none"
                >
                  {VEHICLE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-date" className="font-label text-label-md text-navy">
                  Preferred Travel Date
                </label>
                <input
                  id="contact-date"
                  name="travelDate"
                  type="date"
                  value={travelDate}
                  onChange={(e) => setTravelDate(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-navy focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="contact-guests" className="font-label text-label-md text-navy">
                  Number of Guests
                </label>
                <input
                  id="contact-guests"
                  name="guests"
                  type="number"
                  min="1"
                  max="40"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                  className="rounded-lg border border-outline-variant bg-white px-3.5 py-2.5 font-body text-body-md text-on-surface tabular-nums focus:border-navy focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2 flex flex-col gap-1.5">
                <label htmlFor="contact-message" className="font-label text-label-md text-navy">
                  Notes or Stay Preference
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Houseboat night, hotel category, pickup time, children, or special requests..."
                  className="rounded-lg border border-outline-variant bg-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-navy focus:outline-none"
                />
              </div>

              {error && (
                <p className="sm:col-span-2 font-body text-body-sm text-error" role="alert">
                  {error}
                </p>
              )}

              <div className="sm:col-span-2 pt-1 flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-8 py-3.5 font-label text-label-lg hover:bg-gold/90 disabled:opacity-70 transition-colors cursor-pointer"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  <span>{submitting ? 'Opening WhatsApp...' : 'Send on WhatsApp'}</span>
                </button>
                <span className="font-body text-body-sm text-on-surface-variant">
                  Opens WhatsApp directly to {BRAND.phonePrimary} with your trip details.
                </span>
              </div>
            </form>
          </div>

          {/* Saved Enquiries */}
          {savedEnquiries.length > 0 && (
            <div className="rounded-xl bg-surface-container-low border border-outline-variant/60 p-5 flex flex-col gap-3">
              <h3 className="font-title text-title-md text-navy">Recent Saved Enquiries</h3>
              <div className="flex flex-col gap-3">
                {savedEnquiries.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg bg-white border border-outline-variant/60 p-3.5 flex flex-col gap-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-label text-label-md text-navy">{item.packageTitle}</p>
                      <span className="font-body text-body-sm text-on-surface-variant">
                        {item.createdAt}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {item.name} • {item.guests} guest{item.guests === '1' ? '' : 's'}
                      {item.travelDate ? ` • ${item.travelDate}` : ''}
                      {item.hotelCategory ? ` • ${item.hotelCategory}` : ''}
                      {item.vehicle ? ` • ${item.vehicle}` : ''}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Google Maps Section */}
      <section className="px-4 md:px-6 pb-12 md:pb-16">
        <div className="mx-auto max-w-6xl rounded-xl bg-white border border-outline-variant/70 overflow-hidden shadow-xs">
          <div className="p-5 md:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/50">
            <div>
              <h2 className="font-headline text-headline-md text-navy">Find Our Srinagar Office</h2>
              <p className="font-body text-body-md text-on-surface-variant">{BRAND.address}</p>
            </div>
            <a
              href={BRAND.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-navy text-white px-5 py-2.5 font-label text-label-md hover:bg-royal-blue transition-colors shrink-0"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>Open in Google Maps</span>
            </a>
          </div>
          <div className="aspect-[16/9] sm:aspect-[21/9] w-full bg-surface-container-low">
            <iframe
              title="Burzul Voyajes Srinagar Office Location"
              src={BRAND.googleMapsEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full border-0"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    </main>
  );
}
