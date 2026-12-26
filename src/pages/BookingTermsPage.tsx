import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta';
import SafeImage from '../components/SafeImage';
import { BOOKING_TERMS, BRAND, buildWhatsAppUrl, IMAGES } from '../data/voyajesData';

export default function BookingTermsPage() {
  return (
    <main className="flex-1">
      <PageMeta
        title="Booking Terms — Burzul Voyajes | Policies & Guidelines"
        description="Read Burzul Voyajes booking terms covering quotes, advance payments, cancellations, weather conditions, Gulmarg Gondola tickets, and local union cabs."
      />
      {/* Banner */}
      <section className="relative bg-navy text-white overflow-hidden">
        <SafeImage
          src={IMAGES.autumnValley}
          alt="Booking Terms for Burzul Voyajes"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-navy/75" />
        <div className="relative mx-auto max-w-4xl px-4 md:px-6 py-12 md:py-16 flex flex-col items-center text-center gap-3">
          <span className="rounded-full bg-gold text-navy px-3 py-1 font-label text-label-sm">
            Burzul Voyajes • Policies
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white">
            Booking Terms
          </h1>
          <p className="font-body text-body-md text-white/90 max-w-xl">
            Clear guidelines from Burzul Voyajes covering quotes, payments, weather adjustments,
            Gondola tickets, and local union cab regulations.
          </p>
        </div>
      </section>

      {/* Terms Cards */}
      <section className="mx-auto max-w-4xl px-4 md:px-6 py-10 md:py-14 flex flex-col gap-5">
        {BOOKING_TERMS.map((section, idx) => (
          <article
            key={section.title}
            className="rounded-xl bg-white border border-outline-variant/70 p-5 md:p-6 flex flex-col gap-3"
          >
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-navy text-white px-3 py-0.5 font-label text-label-sm shrink-0">
                0{idx + 1}
              </span>
              <h2 className="font-title text-title-lg text-navy">{section.title}</h2>
            </div>
            <ul className="flex flex-col gap-2 font-body text-body-md text-on-surface-variant">
              {section.points.map((point) => (
                <li key={point}>• {point}</li>
              ))}
            </ul>
          </article>
        ))}

        <div className="rounded-xl bg-surface-container-low border border-outline-variant/60 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-2">
          <div>
            <h3 className="font-title text-title-md text-navy">Questions before booking?</h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              Reach our Srinagar desk at {BRAND.phonePrimary} or {BRAND.email}.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/payments"
              className="min-h-[44px] inline-flex items-center justify-center rounded-full border border-outline-variant bg-white text-navy px-5 py-2.5 font-label text-label-md hover:bg-soft-slate transition-colors"
            >
              UPI Payment QR
            </Link>
            <Link
              to="/contact"
              className="min-h-[44px] inline-flex items-center justify-center rounded-full bg-navy text-white px-5 py-2.5 font-label text-label-md hover:bg-royal-blue transition-colors"
            >
              Contact
            </Link>
            <a
              href={buildWhatsAppUrl('Hi Burzul Voyajes, I have a question about booking terms.')}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center justify-center rounded-full bg-gold text-navy px-5 py-2.5 font-label text-label-md hover:bg-gold/90 transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
