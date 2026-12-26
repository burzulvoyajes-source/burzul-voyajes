import { ArrowRight, Check, ChevronDown, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import HeroEnquiryForm from '../components/HeroEnquiryForm';
import PageMeta from '../components/PageMeta';
import PackageQuickViewModal from '../components/PackageQuickViewModal';
import SafeImage from '../components/SafeImage';
import SocialLinks from '../components/SocialLinks';
import StayCategoriesSection from '../components/StayCategoriesSection';
import VehiclesSection from '../components/VehiclesSection';
import { usePricing } from '../context/PricingContext';
import {
  BRAND,
  buildWhatsAppUrl,
  DESTINATIONS,
  FAQ_ITEMS,
  IMAGES,
  PRICE_NOTE,
  SERVICES,
  TourPackage,
} from '../data/voyajesData';

const GULMARG_SNOW_GALLERY = [
  {
    src: IMAGES.gulmargGondola,
    alt: 'Bright sunlit Gulmarg Gondola cabins above snowy pine trees',
    caption: 'Gulmarg Gondola & Apharwat Peaks',
  },
  {
    src: IMAGES.gulmargSnow,
    alt: 'Snow-covered meadows and wooden chalet in Gulmarg, Kashmir',
    caption: 'Alpine Snow Meadows & Chalets',
  },
  {
    src: IMAGES.gulmargWinterTrail,
    alt: 'Snowy pine forest walking trail in Gulmarg during winter',
    caption: 'Fresh Powder Trails Through Pines',
  },
];

export default function HomePage() {
  const { packages, settings } = usePricing();
  const featuredPackages = packages.filter((pkg) => pkg.featured);
  const classicPackage = packages[0];
  const gulmargPackage = packages.find((pkg) => pkg.slug === 'gulmarg-snow-escape') ?? packages[2];
  const gurezPackage = packages.find((pkg) => pkg.slug === 'gurez-valley-escape');
  const topDestinations = DESTINATIONS.slice(0, 4);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [quickViewPkg, setQuickViewPkg] = useState<TourPackage | null>(null);

  return (
    <main className="flex-1">
      <PageMeta
        title="Burzul Voyajes — Srinagar, Kashmir Tour Packages"
        description="Burzul Voyajes plans custom Kashmir & Ladakh tour packages, Dal Lake houseboats, and private cab itineraries directly from Saidpora Eidgah, Srinagar."
      />
      {settings.snowBannerNote.trim() && (
        <div className="bg-gold text-navy px-4 py-2 text-center font-label text-label-sm">
          {settings.snowBannerNote.trim()}
        </div>
      )}
      {/* Hero Banner — Bright snowy Gulmarg Gondola with lighter overlay + side-by-side enquiry form */}
      <section className="relative bg-navy text-white overflow-hidden">
        <SafeImage
          src={IMAGES.gulmargGondola}
          alt="Bright snowy Gulmarg Gondola cable car soaring above pine trees and Apharwat peaks"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy/75 via-navy/50 to-navy/25" />
        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 py-8 md:py-12 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-center">
          <div className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left gap-4">
            <span className="rounded-full bg-gold text-navy px-3.5 py-1 font-label text-label-sm shadow-xs">
              Burzul Voyajes • Srinagar, Kashmir
            </span>
            <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white drop-shadow-sm max-w-xl">
              Where Journeys Become Stories
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-white drop-shadow-xs max-w-xl">
              Custom Kashmir, Gulmarg, Gurez Valley, and Ladakh tour packages planned directly by
              Burzul Voyajes in Srinagar. Meals as per confirmed plan.
            </p>
            <div className="flex flex-col sm:flex-row justify-center lg:justify-start gap-3 pt-1 w-full sm:w-auto">
              <Link
                to="/packages"
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-white text-navy px-6 py-2.5 font-label text-label-md hover:bg-soft-slate transition-colors shadow-xs"
              >
                <span>Explore Packages</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href={buildWhatsAppUrl(
                  'Hi Burzul Voyajes, I would like help planning a Kashmir trip.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-navy/85 border border-white/70 text-white px-6 py-2.5 font-label text-label-md hover:bg-navy transition-colors"
              >
                <MessageCircle className="h-4 w-4 text-gold" aria-hidden="true" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 w-full max-w-md mx-auto lg:max-w-none">
            <HeroEnquiryForm />
          </div>
        </div>
      </section>

      {/* Winter in Gulmarg Snow Section */}
      <section className="bg-surface-container-low border-b border-outline-variant/50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 md:py-16">
          <div className="flex flex-col items-center text-center gap-2 mb-8 max-w-2xl mx-auto">
            <span className="rounded-full bg-gold text-navy px-3.5 py-1 font-label text-label-sm">
              Seasonal Highlight • Dec–Mar
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy">
              Winter in Gulmarg
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Fresh powdery snow, towering deodar pines, and the iconic Gulmarg Gondola.{' '}
              <strong className="text-navy">{gulmargPackage.priceLabel}</strong> — meals as per
              confirmed plan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {GULMARG_SNOW_GALLERY.map((photo) => (
              <figure
                key={photo.caption}
                className="rounded-xl overflow-hidden bg-white border border-outline-variant/70 shadow-xs flex flex-col"
              >
                <div className="aspect-[4/3] overflow-hidden bg-soft-slate">
                  <SafeImage
                    src={photo.src}
                    alt={photo.alt}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <figcaption className="px-4 py-3 text-center font-title text-title-md text-navy">
                  {photo.caption}
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-7">
            <button
              type="button"
              onClick={() => setQuickViewPkg(gulmargPackage)}
              className="min-h-[46px] inline-flex items-center justify-center rounded-full bg-navy text-white px-6 py-2.5 font-label text-label-md hover:bg-royal-blue transition-colors cursor-pointer"
            >
              View Gulmarg Snow Escape
            </button>
            <a
              href={buildWhatsAppUrl(
                'Hi Burzul Voyajes, I would like a quote for Winter in Gulmarg.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-6 py-2.5 font-label text-label-md hover:bg-gold/90 transition-colors"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Send on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>

      {/* Featured Classic Kashmir Highlight */}
      <section className="mx-auto max-w-6xl px-4 md:px-6 py-12 md:py-16">
        <div className="flex flex-col items-center text-center gap-2 mb-8">
          <span className="rounded-full bg-soft-slate text-navy px-3 py-1 font-label text-label-sm">
            Featured Packages
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy">
            Popular Kashmir Itineraries
          </h2>
          <Link
            to="/packages"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-navy hover:text-royal-blue transition-colors pt-1"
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
                <p className="font-label text-label-md text-navy bg-soft-slate/70 rounded-lg px-3 py-1.5 self-start">
                  {pkg.priceLabel}
                </p>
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

        <p className="mt-6 text-center font-body text-body-sm text-on-surface-variant max-w-3xl mx-auto">
          {PRICE_NOTE}
        </p>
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
            <p className="font-title text-title-md text-royal-blue">{classicPackage.priceLabel}</p>
            <p className="font-body text-body-sm text-on-surface-variant -mt-2">{PRICE_NOTE}</p>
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
              <a
                href={buildWhatsAppUrl(classicPackage.whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-6 py-3 font-label text-label-lg hover:bg-gold/90 transition-colors"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                <span>Enquire on WhatsApp</span>
              </a>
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

      {/* Gurez Valley Spotlight */}
      {gurezPackage && (
        <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-12 md:pt-16">
          <div className="rounded-2xl bg-white border border-outline-variant/70 overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-center shadow-xs">
            <div className="lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:h-full bg-soft-slate overflow-hidden">
              <SafeImage
                src={gurezPackage.image}
                alt={gurezPackage.imageAlt}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 p-6 md:p-8 flex flex-col items-center lg:items-start text-center lg:text-left gap-3">
              <span className="rounded-full bg-soft-slate text-navy px-3 py-1 font-label text-label-sm">
                New Offbeat Package • {gurezPackage.duration}
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-md text-navy">
                {gurezPackage.title}
              </h2>
              <p className="font-body text-body-md text-on-surface-variant">
                {gurezPackage.summary}
              </p>
              <p className="font-label text-label-sm text-navy/80">
                {gurezPackage.priceLabel} • Meals as per confirmed plan
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setQuickViewPkg(gurezPackage)}
                  className="min-h-[46px] inline-flex items-center justify-center rounded-full bg-navy text-white px-6 py-2.5 font-label text-label-md hover:bg-royal-blue transition-colors cursor-pointer"
                >
                  Quick Preview
                </button>
                <a
                  href={buildWhatsAppUrl(gurezPackage.whatsappMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-6 py-2.5 font-label text-label-md hover:bg-gold/90 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Send on WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Choose Your Stay */}
      <StayCategoriesSection className="bg-white border-t border-outline-variant/40 mt-12 md:mt-16" />

      {/* Our Vehicles */}
      <VehiclesSection className="bg-surface-container-low border-y border-outline-variant/40" />

      {/* Destinations Grid */}
      <section className="mx-auto max-w-6xl px-4 md:px-6 py-12 md:py-16">
        <div className="flex flex-col items-center text-center gap-2 mb-8">
          <span className="rounded-full bg-soft-slate text-navy px-3 py-1 font-label text-label-sm">
            Destinations
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy">
            Valleys, Lakes & Mountain Passes
          </h2>
          <Link
            to="/destinations"
            className="inline-flex items-center gap-1.5 font-label text-label-md text-navy hover:text-royal-blue transition-colors pt-1"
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
          <div className="flex flex-col items-center text-center gap-2 mb-8">
            <span className="rounded-full bg-soft-slate text-navy px-3 py-1 font-label text-label-sm">
              Services
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy">
              Planned Locally by Burzul Voyajes
            </h2>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 font-label text-label-md text-navy hover:text-royal-blue transition-colors pt-1"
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
