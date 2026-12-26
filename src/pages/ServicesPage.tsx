import { Check, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta';
import SafeImage from '../components/SafeImage';
import StayCategoriesSection from '../components/StayCategoriesSection';
import VehiclesSection from '../components/VehiclesSection';
import { buildWhatsAppUrl, IMAGES, SERVICES } from '../data/voyajesData';

export default function ServicesPage() {
  return (
    <main className="flex-1">
      <PageMeta
        title="Services — Burzul Voyajes | Hotels, Houseboats & Cabs"
        description="Custom Kashmir itineraries, hotels & houseboats, private cabs, honeymoon & family tours (extras on request, charged extra), and Gondola guidance from Srinagar."
      />
      {/* Banner */}
      <section className="relative bg-navy text-white overflow-hidden">
        <SafeImage
          src={IMAGES.mountainLodge}
          alt="Kashmir hospitality and travel desk services"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-navy/75" />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6 py-12 md:py-16 flex flex-col items-center text-center gap-3">
          <span className="rounded-full bg-gold text-navy px-3 py-1 font-label text-label-sm">
            Burzul Voyajes • Local Support
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white">
            Services
          </h1>
          <p className="font-body text-body-md text-white/90 max-w-xl">
            Every Burzul Voyajes booking is coordinated directly from our Srinagar office—covering
            stays, private cabs, shikara rides, and honest local advice.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="mx-auto max-w-6xl px-4 md:px-6 py-10 md:py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {SERVICES.map((service) => (
          <article
            key={service.id}
            className="rounded-xl bg-white border border-outline-variant/70 p-5 flex flex-col gap-3"
          >
            <h2 className="font-title text-title-lg text-navy">{service.title}</h2>
            <p className="font-body text-body-md text-on-surface-variant">{service.description}</p>
            <ul className="flex flex-col gap-2 pt-1 mt-auto">
              {service.details.map((detail) => (
                <li
                  key={detail}
                  className="flex items-start gap-2 font-body text-body-sm text-on-surface"
                >
                  <Check className="h-4 w-4 text-success shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      {/* Choose Your Stay */}
      <StayCategoriesSection className="bg-surface-container-low border-t border-outline-variant/40" />

      {/* Our Vehicles */}
      <VehiclesSection className="bg-white border-t border-outline-variant/40" />

      {/* Call to Action */}
      <section className="px-4 md:px-6 py-10 bg-surface-container-low border-y border-outline-variant/40">
        <div className="mx-auto max-w-4xl rounded-xl bg-white border border-outline-variant/70 p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex flex-col gap-1.5">
            <h2 className="font-headline text-headline-md text-navy">
              Need a custom cab or stay quote?
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Share your dates and group size with the Burzul Voyajes desk in Srinagar for a
              tailored quote.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <a
              href={buildWhatsAppUrl('Hi Burzul Voyajes, I would like a custom quote for your services.')}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-6 py-3 font-label text-label-md hover:bg-gold/90 transition-colors"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Send on WhatsApp</span>
            </a>
            <Link
              to="/#quick-enquiry"
              className="min-h-[48px] inline-flex items-center justify-center rounded-full bg-navy text-white px-6 py-3 font-label text-label-md hover:bg-royal-blue transition-colors"
            >
              Book Now
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
