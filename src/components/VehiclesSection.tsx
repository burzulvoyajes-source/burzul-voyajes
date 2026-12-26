import { MessageCircle, Users } from 'lucide-react';
import { buildWhatsAppUrl, VEHICLE_NOTE, VEHICLES } from '../data/voyajesData';
import SafeImage from './SafeImage';

interface VehiclesSectionProps {
  className?: string;
}

export default function VehiclesSection({ className = '' }: VehiclesSectionProps) {
  return (
    <section className={`py-12 md:py-16 ${className}`}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center text-center gap-2 mb-8 max-w-2xl mx-auto">
          <span className="rounded-full bg-soft-slate text-navy px-3.5 py-1 font-label text-label-sm">
            Private Transport
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy">
            Our Vehicles
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Clean, well-maintained tourist vehicles driven by experienced local Kashmiri drivers
            for airport transfers, valley sightseeing, and Ladakh overland routes.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
          {VEHICLES.map((vehicle) => (
            <article
              key={vehicle.id}
              className="w-full max-w-md lg:max-w-none rounded-xl bg-white border border-outline-variant/70 overflow-hidden shadow-xs hover:border-navy/40 transition-colors flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-soft-slate overflow-hidden">
                <SafeImage
                  src={vehicle.image}
                  alt={vehicle.imageAlt}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-navy/90 text-white px-3 py-1 font-label text-label-sm shadow-xs">
                  <Users className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
                  <span>{vehicle.capacity}</span>
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col gap-2 text-center items-center">
                <h3 className="font-title text-title-lg text-navy">{vehicle.name}</h3>
                <p className="font-body text-body-sm text-on-surface-variant flex-1">
                  {vehicle.idealFor}
                </p>
                <div className="w-full pt-2">
                  <a
                    href={buildWhatsAppUrl(vehicle.whatsappMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-5 py-2.5 font-label text-label-md hover:bg-gold/90 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Enquire on WhatsApp</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-6 text-center font-body text-body-sm text-on-surface-variant max-w-2xl mx-auto">
          <strong className="text-navy">{VEHICLE_NOTE}</strong> Local union cabs in Pahalgam,
          Sonamarg, and Tangmarg winter snow-chain zones operate separately as per local rules.
        </p>
      </div>
    </section>
  );
}
