import { Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta';
import SafeImage from '../components/SafeImage';
import SocialLinks from '../components/SocialLinks';
import { BRAND, buildWhatsAppUrl, IMAGES } from '../data/voyajesData';

const PILLARS = [
  {
    title: 'Planned in Srinagar',
    body: 'No distant call centres. Your itinerary is built by people who know real highway drive times, winter snow-chain zones, and the best times to visit each valley.',
  },
  {
    title: 'Transparent Inclusions',
    body: 'Every itinerary clearly separates what is included from union cabs, Gondola tickets, entry fees, and personal expenses so there are no surprises on the road.',
  },
  {
    title: 'Direct Phone & WhatsApp Support',
    body: 'From airport pickup to your departure drop, our Srinagar desk stays one call or WhatsApp message away throughout your trip.',
  },
];

export default function AboutPage() {
  return (
    <main className="flex-1">
      <PageMeta
        title="About Burzul Voyajes — Srinagar, Kashmir"
        description="Learn about Burzul Voyajes in Saidpora Eidgah, Srinagar, led by Proprietor Husafa Ibni Bilal. Transparent inclusions and local Kashmir & Ladakh travel planning."
      />
      {/* Banner */}
      <section className="relative bg-navy text-white overflow-hidden">
        <SafeImage
          src={IMAGES.burzilPass}
          alt="High mountain peaks of Kashmir"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-navy/75" />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6 py-12 md:py-16 flex flex-col items-center text-center gap-3">
          <span className="rounded-full bg-gold text-navy px-3 py-1 font-label text-label-sm">
            Burzul Voyajes • Our Desk
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white">
            About Burzul Voyajes
          </h1>
          <p className="font-body text-body-md text-white/90 max-w-xl">
            {BRAND.tagline} — based in Srinagar, Kashmir, led by Proprietor {BRAND.proprietor}.
          </p>
        </div>
      </section>

      {/* Story Section */}
      <section className="mx-auto max-w-6xl px-4 md:px-6 py-10 md:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5">
          <div className="rounded-xl overflow-hidden border border-outline-variant/70 bg-navy aspect-[4/3]">
            <SafeImage
              src={IMAGES.kashmirLake}
              alt="Dal Lake in Srinagar, Kashmir"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-white rounded-xl p-3 border border-outline-variant/60 self-start shadow-xs">
            <img src={BRAND.logo} alt={BRAND.logoAlt} className="h-24 sm:h-28 w-auto object-contain" />
          </div>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-md text-navy">
            Local knowledge for unhurried Kashmir & Ladakh trips
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Burzul Voyajes operates directly from Saidpora Eidgah in Srinagar. We work with couples,
            families, and small groups to design dependable itineraries across Srinagar, Dal Lake,
            Gulmarg, Pahalgam, Sonamarg, and Ladakh.
          </p>
          <p className="font-body text-body-md text-on-surface-variant">
            Whether you are travelling for your first shikara sunset or crossing Zoji La overland,
            we keep communication simple, pricing clear, and pacing realistic.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Link
              to="/packages"
              className="min-h-[48px] inline-flex items-center justify-center rounded-full bg-navy text-white px-6 py-3 font-label text-label-md hover:bg-royal-blue transition-colors"
            >
              Explore Packages
            </Link>
            <a
              href={buildWhatsAppUrl('Hi Burzul Voyajes, I would like to speak with your Srinagar desk.')}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center rounded-full bg-gold text-navy px-6 py-3 font-label text-label-md hover:bg-gold/90 transition-colors"
            >
              WhatsApp Us
            </a>
          </div>
        </div>
      </section>

      {/* Why Travel With Us */}
      <section className="px-4 md:px-6 py-10 md:py-14 bg-surface-container-low border-y border-outline-variant/40">
        <div className="mx-auto max-w-6xl flex flex-col gap-8">
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-md text-navy text-center">
            How we plan every trip
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PILLARS.map((pillar) => (
              <article
                key={pillar.title}
                className="rounded-xl bg-white border border-outline-variant/70 p-5 flex flex-col gap-2"
              >
                <h3 className="font-title text-title-lg text-navy">{pillar.title}</h3>
                <p className="font-body text-body-md text-on-surface-variant">{pillar.body}</p>
              </article>
            ))}
          </div>

          {/* Desk Card */}
          <div className="rounded-xl bg-white border border-outline-variant/70 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex flex-col gap-2">
              <h3 className="font-title text-title-lg text-navy">{BRAND.deskHeading}</h3>
              <p className="font-body text-body-md text-on-surface-variant">
                Proprietor: {BRAND.proprietor}
              </p>
              <a
                href={BRAND.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-start gap-2 font-body text-body-sm text-navy hover:text-royal-blue"
              >
                <MapPin className="h-4 w-4 text-navy shrink-0 mt-0.5" aria-hidden="true" />
                <span>{BRAND.address}</span>
              </a>
              <SocialLinks variant="light" className="pt-1" />
            </div>
            <div className="flex flex-col gap-2 font-body text-body-sm text-navy">
              <a href={BRAND.phonePrimaryHref} className="inline-flex items-center gap-2 tabular-nums hover:text-royal-blue">
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{BRAND.phonePrimary}</span>
              </a>
              <a href={BRAND.phoneSecondaryHref} className="inline-flex items-center gap-2 tabular-nums hover:text-royal-blue">
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{BRAND.phoneSecondary}</span>
              </a>
              <a href={BRAND.emailHref} className="inline-flex items-center gap-2 hover:text-royal-blue">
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
