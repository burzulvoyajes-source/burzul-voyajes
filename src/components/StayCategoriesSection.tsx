import { Check, MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl, STAY_CATEGORIES } from '../data/voyajesData';
import SafeImage from './SafeImage';

interface StayCategoriesSectionProps {
  className?: string;
}

export default function StayCategoriesSection({ className = '' }: StayCategoriesSectionProps) {
  return (
    <section className={`py-12 md:py-16 ${className}`}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-center text-center gap-2 mb-8 max-w-2xl mx-auto">
          <span className="rounded-full bg-gold text-navy px-3.5 py-1 font-label text-label-sm">
            Hotels & Houseboats
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy">
            Choose Your Stay
          </h2>
          <p className="font-body text-body-md text-on-surface-variant">
            Mix and match comfortable hotels across Srinagar, Gulmarg, and Pahalgam with a
            traditional Dal Lake houseboat night. Meals as per confirmed plan.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STAY_CATEGORIES.map((stay) => (
            <article
              key={stay.id}
              className="rounded-xl bg-white border border-outline-variant/70 overflow-hidden shadow-xs hover:border-navy/40 transition-colors flex flex-col"
            >
              <div className="relative aspect-[4/3] bg-soft-slate overflow-hidden">
                <SafeImage
                  src={stay.image}
                  alt={stay.imageAlt}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                />
                <span className="absolute top-3 left-3 rounded-full bg-navy/90 text-white px-3 py-1 font-label text-label-sm">
                  {stay.tierLabel}
                </span>
              </div>
              <div className="p-4 sm:p-5 flex-1 flex flex-col gap-2.5">
                <h3 className="font-title text-title-lg text-navy">{stay.title}</h3>
                <p className="font-label text-label-sm text-royal-blue">{stay.priceNote}</p>
                <p className="font-body text-body-sm text-on-surface-variant">
                  {stay.description}
                </p>
                <ul className="flex flex-col gap-1.5 pt-1 flex-1">
                  {stay.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 font-body text-body-sm text-on-surface"
                    >
                      <Check className="h-4 w-4 text-success shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-2">
                  <a
                    href={buildWhatsAppUrl(stay.whatsappMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-4 py-2.5 font-label text-label-md hover:bg-gold/90 transition-colors"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    <span>Enquire</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
