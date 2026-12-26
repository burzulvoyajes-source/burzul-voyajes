import { ArrowRight, Check, ChevronDown, MapPin, Phone, QrCode } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageMeta from '../components/PageMeta';
import PackageQuickViewModal from '../components/PackageQuickViewModal';
import SafeImage from '../components/SafeImage';
import SocialLinks from '../components/SocialLinks';
import {
  BRAND,
  buildWhatsAppUrl,
  DESTINATIONS,
  FAQ_ITEMS,
  IMAGES,
  PACKAGES,
  SERVICES,
  TourPackage,
} from '../data/voyajesData';

export default function HomePage() {
  const navigate = useNavigate();
  const featuredPackages = PACKAGES.filter((pkg) => pkg.featured);
  const classicPackage = PACKAGES[0];
  const topDestinations = DESTINATIONS.slice(0, 4);
  const [selectedSlug, setSelectedSlug] = useState(PACKAGES[0].slug);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [quickViewPkg, setQuickViewPkg] = useState<TourPackage | null>(null);

  return (
    <main className="flex-1">
      <PageMeta
        title="Burzul Voyajes — Srinagar, Kashmir Tour Packages"
        description="Burzul Voyajes plans custom Kashmir & Ladakh tour packages, Dal Lake houseboats, and private cab itineraries directly from Saidpora Eidgah, Srinagar."
      />
      {/* Hero Banner */}
      <section className="relative bg-navy text-white overflow-hidden">
        <SafeImage
          src={IMAGES.kashmirLake}
          alt="Dal Lake and Zabarwan mountains in Srinagar, Kashmir"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-navy/75" />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6 py-14 md:py-24 flex flex-col gap-5">
          <span className="rounded-full bg-gold text-navy px-3.5 py-1 font-label text-label-sm self-start">
            Burzul Voyajes • Srinagar, Kashmir
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white max-w-2xl">
            Where Journeys Become Stories
          </h1>
          <p className="font-body text-body-md md:text-body-lg text-white/90 max-w-xl">
            Burzul Voyajes crafts custom Kashmir and Ladakh tour packages, Dal Lake houseboats,
            and private cab itineraries planned directly from our desk in Srinagar.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              to="/packages/classic-kashmir"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-7 py-3.5 font-label text-label-lg hover:bg-gold/90 transition-colors"
            >
              <span>View Classic Kashmir</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/packages"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center rounded-full bg-white text-navy px-7 py-3.5 font-label text-label-lg hover:bg-soft-slate transition-colors"
            >
              All Packages
            </Link>
            <a
              href={buildWhatsAppUrl(
                'Hi Burzul Voyajes, I would like help planning a Kashmir trip.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center rounded-full border border-white/60 text-white px-7 py-3.5 font-label text-label-lg hover:bg-white/10 transition-colors"
            >
              WhatsApp
            </a>
          </div>
        </div>
      </section>

      {/* Quick Trip Finder Bar */}
      <section className="bg-surface-container-low border-b border-outline-variant/50">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-5">
          <div className="rounded-xl bg-white border border-outline-variant/70 p-4 md:p-5 shadow-xs flex flex-col md:flex-row md:items-end gap-4">
            <div className="flex-1 flex flex-col gap-1.5">
              <label htmlFor="quick-package" className="font-label text-label-sm text-navy">
                Find Your Kashmir & Ladakh Trip
              </label>
              <select
                id="quick-package"
                value={selectedSlug}
                onChange={(e) => setSelectedSlug(e.target.value)}
                className="min-h-[46px] rounded-lg border border-outline-variant bg-white px-3.5 py-2.5 font-body text-body-md text-on-surface focus:border-navy focus:outline-none"
              >
                {PACKAGES.map((pkg) => (
                  <option key={pkg.slug} value={pkg.slug}>
                    {pkg.shortTitle} ({pkg.duration})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => navigate(`/packages/${selectedSlug}`)}
                className="min-h-[46px] inline-flex items-center justify-center rounded-full bg-navy text-white px-6 py-2.5 font-label text-label-md hover:bg-royal-blue transition-colors cursor-pointer"
              >
                View Itinerary
              </button>
              <Link
                to={`/contact?package=${selectedSlug}`}
                className="min-h-[46px] inline-flex items-center justify-center rounded-full bg-gold text-navy px-6 py-2.5 font-label text-label-md hover:bg-gold/90 transition-colors"
              >
                Get Custom Quote
              </Link>
              <Link
                to="/payments"
                className="min-h-[46px] inline-flex items-center justify-center gap-1.5 rounded-full border border-outline-variant bg-white text-navy px-5 py-2.5 font-label text-label-md hover:bg-soft-slate transition-colors"
              >
                <QrCode className="h-4 w-4" aria-hidden="true" />
                <span>UPI QR</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Classic Kashmir Highlight */}
      <section className="mx-auto max-w-6xl px-4 md:px-6 py-12 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="flex flex-col gap-1.5">
            <span className="rounded-full bg-soft-slate text-navy px-3 py-1 font-label text-label-sm self-start">
              Featured Packages
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy">
              Popular Kashmir Itineraries
            </h2>
          </div>
          <Link
            to="/packages"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-navy hover:text-royal-blue transition-colors self-start md:self-auto"
          >
            <span>Browse all packages</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredPackages.map((pkg) => (
            <article
              key={pkg.slug}
              className="rounded-xl bg-white border border-outline-variant/70 overflow-hidden flex flex-col shadow-xs hover:border-navy/40 transition-colors"
            >
              <Link to={`/packages/${pkg.slug}`} className="block relative aspect-[4/3] overflow-hidden bg-navy">
                <SafeImage
                  src={pkg.image}
                  alt={pkg.imageAlt}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 rounded-full bg-gold text-navy px-3 py-1 font-label text-label-sm shadow-sm">
                  {pkg.duration}
                </span>
              </Link>
              <div className="p-5 flex-1 flex flex-col gap-3">
                <h3 className="font-title text-title-lg text-navy">
                  <Link to={`/packages/${pkg.slug}`} className="hover:text-royal-blue transition-colors">
                    {pkg.title}
                  </Link>
                </h3>
                <p className="font-body text-body-md text-on-surface-variant flex-1">
                  {pkg.summary}
                </p>
                <p className="font-label text-label-sm text-navy/80">{pkg.priceLabel}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1">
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
      </section>

      {/* Spotlight: Classic Kashmir 6-Day Breakdown Preview */}
      <section className="bg-surface-container-low border-y border-outline-variant/40">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-12 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <span className="rounded-full bg-gold text-navy px-3 py-1 font-label text-label-sm self-start">
              {classicPackage.duration}
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy">
              {classicPackage.title}
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {classicPackage.subtitle}
            </p>
            <ul className="flex flex-col gap-2 pt-1">
              {classicPackage.includes.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 font-body text-body-md text-on-surface"
                >
                  <Check className="h-5 w-5 text-success shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-col sm:flex-row flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={() => setQuickViewPkg(classicPackage)}
                className="min-h-[48px] inline-flex items-center justify-center rounded-full bg-navy text-white px-6 py-3 font-label text-label-lg hover:bg-royal-blue transition-colors cursor-pointer"
              >
                Quick Preview Pop-Up
              </button>
              <Link
                to="/packages/classic-kashmir"
                className="min-h-[48px] inline-flex items-center justify-center rounded-full border border-navy text-navy px-6 py-3 font-label text-label-lg hover:bg-soft-slate transition-colors"
              >
                Full 6-Day Page
              </Link>
              <Link
                to="/contact?package=classic-kashmir"
                className="min-h-[48px] inline-flex items-center justify-center rounded-full bg-gold text-navy px-6 py-3 font-label text-label-lg hover:bg-gold/90 transition-colors"
              >
                Enquire
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {classicPackage.itinerary.map((day) => (
              <article
                key={day.day}
                className="rounded-xl bg-white border border-outline-variant/70 p-4 flex flex-col gap-1.5"
              >
                <span className="rounded-full bg-navy text-white px-3 py-0.5 font-label text-label-sm self-start">
                  Day {day.day}
                </span>
                <h3 className="font-title text-title-lg text-navy">{day.title}</h3>
                <p className="font-body text-body-sm text-on-surface-variant">{day.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Destinations Grid */}
      <section className="mx-auto max-w-6xl px-4 md:px-6 py-12 md:py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="flex flex-col gap-1.5">
            <span className="rounded-full bg-soft-slate text-navy px-3 py-1 font-label text-label-sm self-start">
              Destinations
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy">
              Valleys, Lakes & Mountain Passes
            </h2>
          </div>
          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-navy hover:text-royal-blue transition-colors self-start md:self-auto"
          >
            <span>All destinations</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {topDestinations.map((dest) => (
            <Link
              key={dest.slug}
              to={`/packages/${dest.relatedPackageSlug}`}
              className="group relative rounded-xl overflow-hidden bg-navy aspect-[3/4] flex flex-col justify-end p-5"
            >
              <SafeImage
                src={dest.image}
                alt={dest.imageAlt}
                className="absolute inset-0 w-full h-full object-cover opacity-75 group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/45 to-transparent" />
              <div className="relative flex flex-col gap-1">
                <p className="font-label text-label-sm text-gold">{dest.driveTime}</p>
                <h3 className="font-title text-title-lg text-white">{dest.name}</h3>
                <p className="font-body text-body-sm text-white/85 line-clamp-2">
                  {dest.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Services Summary */}
      <section className="bg-surface-container-low border-t border-outline-variant/40">
        <div className="mx-auto max-w-6xl px-4 md:px-6 py-12 md:py-16">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="flex flex-col gap-1.5">
              <span className="rounded-full bg-soft-slate text-navy px-3 py-1 font-label text-label-sm self-start">
                Services
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy">
                Planned Locally by Burzul Voyajes
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-navy hover:text-royal-blue transition-colors self-start md:self-auto"
            >
              <span>View all services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {SERVICES.slice(0, 3).map((service) => (
              <article
                key={service.id}
                className="rounded-xl bg-white border border-outline-variant/70 p-5 flex flex-col gap-2.5"
              >
                <h3 className="font-title text-title-lg text-navy">{service.title}</h3>
                <p className="font-body text-body-md text-on-surface-variant">
                  {service.description}
                </p>
              </article>
            ))}
          </div>

          {/* Srinagar Desk Callout */}
          <div className="mt-10 rounded-xl bg-navy text-white p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="bg-white rounded-xl p-2 self-start shrink-0 shadow-xs">
                <img
                  src={BRAND.logo}
                  alt={BRAND.logoAlt}
                  className="h-16 w-auto object-contain"
                />
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-headline text-headline-md text-white">
                  Speak with the Burzul Voyajes Desk
                </h3>
                <a
                  href={BRAND.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-2 font-body text-body-md text-white/85 hover:text-gold transition-colors"
                >
                  <MapPin className="h-5 w-5 text-gold shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{BRAND.address}</span>
                </a>
                <SocialLinks variant="dark" className="pt-1" />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href={BRAND.phonePrimaryHref}
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-white text-navy px-5 py-3 font-label text-label-md tabular-nums hover:bg-soft-slate transition-colors"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{BRAND.phonePrimary}</span>
              </a>
              <Link
                to="/contact"
                className="min-h-[48px] inline-flex items-center justify-center rounded-full bg-gold text-navy px-6 py-3 font-label text-label-md hover:bg-gold/90 transition-colors"
              >
                Plan Your Trip
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      <section className="mx-auto max-w-4xl px-4 md:px-6 py-12 md:py-16">
        <div className="flex flex-col gap-1.5 mb-8 text-center items-center">
          <span className="rounded-full bg-soft-slate text-navy px-3 py-1 font-label text-label-sm">
            Common Questions
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy">
            Traveler FAQs
          </h2>
        </div>
        <div className="flex flex-col gap-3">
          {FAQ_ITEMS.map((faq, idx) => {
            const expanded = openFaq === idx;
            return (
              <div
                key={faq.question}
                className="rounded-xl bg-white border border-outline-variant/70 overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  aria-expanded={expanded}
                  className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-title text-title-md text-navy hover:bg-surface-container-low transition-colors cursor-pointer"
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-navy transition-transform ${
                      expanded ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {expanded && (
                  <div className="px-5 pb-4 font-body text-body-md text-on-surface-variant border-t border-outline-variant/30 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
      <PackageQuickViewModal pkg={quickViewPkg} onClose={() => setQuickViewPkg(null)} />
    </main>
  );
}
