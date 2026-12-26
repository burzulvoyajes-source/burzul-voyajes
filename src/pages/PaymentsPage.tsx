import { CheckCircle2, Download, Mail, MessageCircle, Phone, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta';
import SafeImage from '../components/SafeImage';
import { BRAND, buildWhatsAppUrl, IMAGES } from '../data/voyajesData';

const STEPS = [
  {
    step: '01',
    title: 'Confirm your package quote',
    description:
      'Finalize travel dates, hotel or houseboat category, and cab details with our Srinagar desk over phone or WhatsApp.',
  },
  {
    step: '02',
    title: 'Scan & pay advance via UPI',
    description:
      'Use Google Pay, PhonePe, Paytm, BHIM, or any UPI app to scan the official Burzul Voyajes QR code and pay only the agreed advance.',
  },
  {
    step: '03',
    title: 'Share screenshot on WhatsApp',
    description:
      'Send the payment screenshot and traveller name to our WhatsApp desk to receive your written booking confirmation voucher.',
  },
];

export default function PaymentsPage() {
  return (
    <main className="flex-1">
      <PageMeta
        title="UPI Payments — Burzul Voyajes | Pay Booking Advance"
        description="Pay your confirmed Burzul Voyajes booking advance via Google Pay, PhonePe, Paytm, or any UPI app using our official QR code and verify on WhatsApp."
      />
      {/* Banner */}
      <section className="relative bg-navy text-white overflow-hidden">
        <SafeImage
          src={IMAGES.kashmirLake}
          alt="Burzul Voyajes UPI Payments"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-navy/75" />
        <div className="relative mx-auto max-w-5xl px-4 md:px-6 py-12 md:py-16 flex flex-col items-center text-center gap-3">
          <span className="rounded-full bg-gold text-navy px-3 py-1 font-label text-label-sm">
            Burzul Voyajes • UPI Payments
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white">
            Pay Booking Advance
          </h1>
          <p className="font-body text-body-md text-white/90 max-w-xl">
            Pay your confirmed booking advance securely using any UPI app (Google Pay, PhonePe,
            Paytm, or BHIM) and share the screenshot with our Srinagar desk.
          </p>
        </div>
      </section>

      {/* QR & Instructions */}
      <section className="mx-auto max-w-5xl px-4 md:px-6 py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* QR Card */}
        <div className="lg:col-span-5">
          <div className="rounded-xl bg-white border border-outline-variant/80 p-6 flex flex-col items-center text-center gap-4 shadow-sm">
            <img
              src={BRAND.logo}
              alt={BRAND.logoAlt}
              className="h-14 w-auto object-contain"
            />
            <div className="w-full max-w-[280px] rounded-xl bg-white border border-outline-variant/60 p-3">
              <img
                src={BRAND.paymentQrImage}
                alt="Burzul Voyajes official UPI payment QR code"
                className="w-full h-auto object-contain rounded-lg"
              />
            </div>
            <p className="inline-flex items-center gap-1.5 font-label text-label-sm text-success">
              <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Official Burzul Voyajes UPI QR</span>
            </p>
            <div className="w-full flex flex-col gap-2.5 pt-1">
              <a
                href={BRAND.paymentQrImage}
                download="Burzul-Voyajes-UPI-QR.png"
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-navy text-white px-5 py-2.5 font-label text-label-md hover:bg-royal-blue transition-colors"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download QR Code</span>
              </a>
              <a
                href={buildWhatsAppUrl(
                  'Hi Burzul Voyajes, I have paid the booking advance via UPI. Sharing my payment screenshot shortly.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-5 py-2.5 font-label text-label-md hover:bg-gold/90 transition-colors"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Send Screenshot on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Steps & Policies */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="flex flex-col gap-4">
            <h2 className="font-headline text-headline-md text-navy">How to complete your advance payment</h2>
            {STEPS.map((item) => (
              <article
                key={item.step}
                className="rounded-xl bg-white border border-outline-variant/70 p-5 flex items-start gap-4"
              >
                <span className="rounded-full bg-navy text-white px-3 py-1 font-label text-label-sm shrink-0">
                  {item.step}
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-title text-title-lg text-navy">{item.title}</h3>
                  <p className="font-body text-body-md text-on-surface-variant">
                    {item.description}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="rounded-xl bg-surface-container-low border border-outline-variant/60 p-5 flex flex-col gap-2.5">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="h-5 w-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
              <p className="font-body text-body-sm text-on-surface-variant">
                Please pay only after receiving a written quote and advance amount from our
                Srinagar desk. Remaining balance terms are clearly listed on your voucher and in our{' '}
                <Link to="/booking-terms" className="text-navy font-bold hover:underline">
                  Booking Terms
                </Link>
                .
              </p>
            </div>
            <div className="flex flex-wrap gap-4 pt-2 font-body text-body-sm text-navy">
              <a
                href={BRAND.phonePrimaryHref}
                className="inline-flex items-center gap-1.5 tabular-nums hover:text-royal-blue"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{BRAND.phonePrimary}</span>
              </a>
              <a
                href={BRAND.emailHref}
                className="inline-flex items-center gap-1.5 hover:text-royal-blue"
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>{BRAND.email}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
