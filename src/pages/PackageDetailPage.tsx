import { ArrowLeft, MessageCircle } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import PageMeta from '../components/PageMeta';
import SafeImage from '../components/SafeImage';
import { usePricing } from '../context/PricingContext';
import { buildWhatsAppUrl, PRICE_NOTE } from '../data/voyajesData';

export default function PackageDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { packages } = usePricing();
  const pkg = packages.find((item) => item.slug === slug);

  if (!pkg) {
    return <Navigate to="/packages" replace />;
  }

  return (
    <main className="flex-1">
      <PageMeta
        title={`${pkg.title} — Burzul Voyajes`}
        description={`${pkg.summary} Meals as per confirmed plan. Planned in Srinagar by Burzul Voyajes.`}
      />
      {/* Banner — centered for clean desktop and mobile fit */}
      <section className="relative bg-navy text-white overflow-hidden">
        <SafeImage
          src={pkg.image}
          alt={pkg.imageAlt}
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-navy/75" />
        <div className="relative mx-auto max-w-4xl px-4 md:px-6 py-10 md:py-16 flex flex-col items-center text-center gap-4">
          <Link
            to="/packages"
            className="inline-flex items-center gap-1 font-label text-label-sm text-white hover:text-gold transition-colors"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>All Packages</span>
          </Link>
          <span className="rounded-full bg-gold text-navy px-3 py-1 font-label text-label-sm">
            Burzul Voyajes • {pkg.duration}
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white">
            {pkg.title}
          </h1>
          <p className="font-title text-title-lg text-gold">{pkg.priceLabel}</p>
          <p className="font-body text-body-sm text-white/85 max-w-2xl">{PRICE_NOTE}</p>
          <p className="font-body text-body-md text-white/90 max-w-2xl">{pkg.subtitle}</p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-1 w-full sm:w-auto">
            <a
              href={buildWhatsAppUrl(pkg.whatsappMessage)}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto sm:min-w-[200px] min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-6 py-3.5 font-label text-label-lg hover:bg-gold/90 transition-colors"
            >
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
              <span>Send on WhatsApp</span>
            </a>
            <Link
              to="/payments"
              className="w-full sm:w-auto sm:min-w-[160px] min-h-[48px] inline-flex items-center justify-center rounded-full border border-white/60 text-white px-6 py-3.5 font-label text-label-lg hover:bg-white/10 transition-colors"
            >
              Pay Advance QR
            </Link>
          </div>
        </div>
      </section>

      {/* Day-by-Day Itinerary */}
      <section className="mx-auto max-w-4xl px-4 md:px-6 py-10 md:py-14 flex flex-col gap-4">
        <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy text-center mb-2">
          {pkg.itineraryHeading}
        </h2>
        <div className="flex flex-col gap-4">
          {pkg.itinerary.map((item) => (
            <article
              key={item.day}
              className="rounded-xl bg-white border border-outline-variant/70 p-4 md:p-5 flex flex-col gap-1.5"
            >
              <span className="rounded-full bg-navy text-white px-3 py-0.5 font-label text-label-sm self-start">
                Day {item.day}
              </span>
              <h3 className="font-title text-title-lg text-navy">{item.title}</h3>
              <p className="font-body text-body-md text-on-surface-variant">{item.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Includes & Excludes */}
      <section className="px-4 md:px-6 py-10 md:py-14 bg-surface-container-low border-y border-outline-variant/40">
        <div className="mx-auto max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-xl bg-white border border-outline-variant/70 p-5 flex flex-col gap-3">
            <h2 className="font-headline text-headline-md text-navy">Includes</h2>
            <ul className="flex flex-col gap-2 font-body text-body-md text-on-surface-variant">
              {pkg.includes.map((entry) => (
                <li key={entry}>• {entry}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl bg-white border border-outline-variant/70 p-5 flex flex-col gap-3">
            <h2 className="font-headline text-headline-md text-navy">Excludes</h2>
            <ul className="flex flex-col gap-2 font-body text-body-md text-on-surface-variant">
              {pkg.excludes.map((entry) => (
                <li key={entry}>• {entry}</li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-2 rounded-lg bg-white border border-outline-variant/60 p-4 flex flex-col gap-1.5 font-body text-body-sm text-on-surface-variant">
            <p className="font-label text-label-sm text-navy">{pkg.priceLabel}</p>
            <p>{PRICE_NOTE}</p>
            <p>
              Special extras (such as flower bed, candlelight dinner, or cake arrangements) are
              available on request, charged extra.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
