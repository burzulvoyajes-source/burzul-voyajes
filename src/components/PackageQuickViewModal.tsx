import { ExternalLink, MessageCircle, X } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { buildWhatsAppUrl, PRICE_NOTE, TourPackage } from '../data/voyajesData';
import SafeImage from './SafeImage';

interface PackageQuickViewModalProps {
  pkg: TourPackage | null;
  onClose: () => void;
}

export default function PackageQuickViewModal({ pkg, onClose }: PackageQuickViewModalProps) {
  useEffect(() => {
    if (!pkg) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [pkg, onClose]);

  if (!pkg) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-navy/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-view-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[88vh] bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col border border-outline-variant/60"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner — mirrors PackageDetailPage exactly */}
        <div className="relative bg-navy text-white p-5 md:p-7 shrink-0 overflow-hidden">
          <SafeImage
            src={pkg.image}
            alt={pkg.imageAlt}
            className="absolute inset-0 w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-navy/80" />
          <div className="relative flex items-start justify-between gap-4">
            <div className="flex flex-col gap-2">
              <span className="rounded-full bg-gold text-navy px-3 py-0.5 font-label text-label-sm self-start">
                Burzul Voyajes • {pkg.duration}
              </span>
              <h2
                id="quick-view-title"
                className="font-display text-headline-lg-mobile md:text-headline-md text-white"
              >
                {pkg.title}
              </h2>
              <p className="font-label text-label-md text-gold">{pkg.priceLabel}</p>
              <p className="font-body text-body-sm text-white/90">{pkg.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close package preview"
              className="rounded-full bg-white/15 hover:bg-white/25 text-white p-2 transition-colors shrink-0 cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable body — exact same itinerary, includes, and excludes */}
        <div className="flex-1 overflow-y-auto p-5 md:p-7 flex flex-col gap-6">
          <section className="flex flex-col gap-3">
            <h3 className="font-headline text-title-lg text-navy">{pkg.itineraryHeading}</h3>
            <div className="flex flex-col gap-3">
              {pkg.itinerary.map((item) => (
                <article
                  key={item.day}
                  className="rounded-xl bg-surface-container-low border border-outline-variant/60 p-4 flex flex-col gap-1"
                >
                  <span className="rounded-full bg-navy text-white px-2.5 py-0.5 font-label text-[11px] self-start">
                    Day {item.day}
                  </span>
                  <h4 className="font-title text-title-md text-navy">{item.title}</h4>
                  <p className="font-body text-body-sm text-on-surface-variant">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl bg-white border border-outline-variant/70 p-4 flex flex-col gap-2">
              <h3 className="font-headline text-title-md text-navy">Includes</h3>
              <ul className="flex flex-col gap-1.5 font-body text-body-sm text-on-surface-variant">
                {pkg.includes.map((entry) => (
                  <li key={entry}>• {entry}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-white border border-outline-variant/70 p-4 flex flex-col gap-2">
              <h3 className="font-headline text-title-md text-navy">Excludes</h3>
              <ul className="flex flex-col gap-1.5 font-body text-body-sm text-on-surface-variant">
                {pkg.excludes.map((entry) => (
                  <li key={entry}>• {entry}</li>
                ))}
              </ul>
            </div>
          </section>

          <div className="rounded-lg bg-soft-slate/60 border border-outline-variant/50 p-3.5 flex flex-col gap-1.5 font-body text-body-sm text-on-surface-variant">
            <p className="font-label text-label-sm text-navy">{pkg.priceLabel}</p>
            <p>{PRICE_NOTE}</p>
            <p>
              Special extras (such as flower bed, candlelight dinner, or cake arrangements) are
              available on request, charged extra.
            </p>
          </div>
        </div>

        {/* Footer actions */}
        <div className="border-t border-outline-variant/60 bg-white px-5 py-4 flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={buildWhatsAppUrl(pkg.whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-5 py-2.5 font-label text-label-md hover:bg-gold/90 transition-colors"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Send on WhatsApp</span>
          </a>
          <Link
            to={`/packages/${pkg.slug}`}
            onClick={onClose}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-white text-navy px-4 py-2.5 font-label text-label-md hover:bg-soft-slate transition-colors ml-auto"
          >
            <span>Open Full Page</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
