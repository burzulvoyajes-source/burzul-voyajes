import { useState } from 'react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta';
import PackageQuickViewModal from '../components/PackageQuickViewModal';
import SafeImage from '../components/SafeImage';
import { usePricing } from '../context/PricingContext';
import {
  buildWhatsAppUrl,
  IMAGES,
  PackageCategory,
  PRICE_NOTE,
  TourPackage,
} from '../data/voyajesData';

type FilterOption = 'All' | PackageCategory;

const FILTERS: FilterOption[] = [
  'All',
  'Classic',
  'Honeymoon',
  'Snow & Winter',
  'Family',
  'Overland',
];

export default function PackagesPage() {
  const { packages } = usePricing();
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const [quickViewPkg, setQuickViewPkg] = useState<TourPackage | null>(null);

  const filteredPackages =
    activeFilter === 'All'
      ? packages
      : packages.filter((pkg) => pkg.category === activeFilter);

  return (
    <main className="flex-1">
      <PageMeta
        title="Tour Packages — Burzul Voyajes | Kashmir & Ladakh"
        description="Browse Classic Kashmir, Honeymoon, Gulmarg Snow Escape, Gurez Valley, Family Circuits, and Ladakh Overland packages from Burzul Voyajes, Srinagar."
      />
      {/* Banner */}
      <section className="relative bg-navy text-white overflow-hidden">
        <SafeImage
          src={IMAGES.kashmirLake}
          alt="Kashmir tour packages"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-navy/75" />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6 py-12 md:py-16 flex flex-col items-center text-center gap-3">
          <span className="rounded-full bg-gold text-navy px-3 py-1 font-label text-label-sm">
            Burzul Voyajes • Kashmir & Ladakh
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white">
            Tour Packages
          </h1>
          <p className="font-body text-body-md text-white/90 max-w-xl">
            Burzul Voyajes quotes every itinerary on request — customised for your dates, stay
            category, and group size from our Srinagar desk.
          </p>
        </div>
      </section>

      {/* Filter Bar + Grid */}
      <section className="mx-auto max-w-6xl px-4 md:px-6 py-10 md:py-14 flex flex-col gap-8">
        <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Filter tour packages">
          {FILTERS.map((filter) => {
            const active = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setActiveFilter(filter)}
                className={`rounded-full px-4 py-2 font-label text-label-md transition-colors cursor-pointer ${
                  active
                    ? 'bg-navy text-white'
                    : 'bg-soft-slate text-navy hover:bg-surface-container-high'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPackages.map((pkg) => (
            <article
              key={pkg.slug}
              className="rounded-xl bg-white border border-outline-variant/70 overflow-hidden flex flex-col hover:border-navy/40 transition-colors"
            >
              <Link
                to={`/packages/${pkg.slug}`}
                className="block relative aspect-[4/3] overflow-hidden bg-navy"
              >
                <SafeImage
                  src={pkg.image}
                  alt={pkg.imageAlt}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 rounded-full bg-gold text-navy px-3 py-1 font-label text-label-sm">
                  {pkg.duration}
                </span>
              </Link>
              <div className="p-5 flex-1 flex flex-col gap-3">
                <div className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-royal-blue">{pkg.category}</span>
                  <h2 className="font-title text-title-lg text-navy">
                    <Link
                      to={`/packages/${pkg.slug}`}
                      className="hover:text-royal-blue transition-colors"
                    >
                      {pkg.title}
                    </Link>
                  </h2>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant">{pkg.subtitle}</p>
                <p className="font-body text-body-md text-on-surface-variant flex-1">
                  {pkg.summary}
                </p>
                <p className="font-label text-label-md text-navy bg-soft-slate/70 rounded-lg px-3 py-1.5 self-start">
                  {pkg.priceLabel}
                </p>
                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setQuickViewPkg(pkg)}
                    className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-full bg-navy text-white px-4 py-2.5 font-label text-label-md hover:bg-royal-blue transition-colors cursor-pointer"
                  >
                    Quick Preview
                  </button>
                  <a
                    href={buildWhatsAppUrl(pkg.whatsappMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] inline-flex items-center justify-center rounded-full bg-gold text-navy px-4 py-2.5 font-label text-label-md hover:bg-gold/90 transition-colors"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="text-center font-body text-body-sm text-on-surface-variant max-w-3xl mx-auto">
          {PRICE_NOTE}
        </p>
      </section>
      <PackageQuickViewModal pkg={quickViewPkg} onClose={() => setQuickViewPkg(null)} />
    </main>
  );
}
