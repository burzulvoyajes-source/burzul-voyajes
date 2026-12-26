import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageMeta from '../components/PageMeta';
import SafeImage from '../components/SafeImage';
import { DESTINATIONS, IMAGES } from '../data/voyajesData';

export default function DestinationsPage() {
  return (
    <main className="flex-1">
      <PageMeta
        title="Destinations — Burzul Voyajes | Kashmir & Ladakh"
        description="Explore Srinagar, Dal Lake, Gulmarg, Pahalgam, Sonamarg, Gurez Valley, Mughal Gardens, and Ladakh with drive times, seasons, and matching packages from Burzul Voyajes."
      />
      {/* Banner */}
      <section className="relative bg-navy text-white overflow-hidden">
        <SafeImage
          src={IMAGES.alpineMeadow}
          alt="Kashmir valleys and mountain destinations"
          loading="eager"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-navy/75" />
        <div className="relative mx-auto max-w-6xl px-4 md:px-6 py-12 md:py-16 flex flex-col items-center text-center gap-3">
          <span className="rounded-full bg-gold text-navy px-3 py-1 font-label text-label-sm">
            Burzul Voyajes • Across the Valley
          </span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-white">
            Destinations
          </h1>
          <p className="font-body text-body-md text-white/90 max-w-xl">
            Explore with Burzul Voyajes — from Dal Lake’s sunset shikaras to the meadows of
            Gulmarg, Pahalgam, Sonamarg, Gurez Valley, and the overland highway into Ladakh.
          </p>
        </div>
      </section>

      {/* Destinations List */}
      <section className="mx-auto max-w-6xl px-4 md:px-6 py-10 md:py-14 grid grid-cols-1 md:grid-cols-2 gap-6">
        {DESTINATIONS.map((dest) => (
          <article
            key={dest.slug}
            className="rounded-xl bg-white border border-outline-variant/70 overflow-hidden flex flex-col"
          >
            <div className="relative aspect-[16/10] bg-navy overflow-hidden">
              <SafeImage
                src={dest.image}
                alt={dest.imageAlt}
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 rounded-full bg-navy/90 text-white px-3 py-1 font-label text-label-sm">
                {dest.region}
              </span>
            </div>
            <div className="p-5 flex-1 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-headline text-headline-md text-navy">{dest.name}</h2>
                <span className="rounded-full bg-soft-slate text-navy px-3 py-0.5 font-label text-label-sm">
                  {dest.driveTime}
                </span>
              </div>
              <p className="font-label text-label-sm text-royal-blue">
                Best time: {dest.bestSeason}
              </p>
              <p className="font-body text-body-md text-on-surface-variant">{dest.description}</p>
              <ul className="flex flex-wrap gap-2 pt-1">
                {dest.highlights.map((h) => (
                  <li
                    key={h}
                    className="rounded-full bg-surface-container-low border border-outline-variant/60 px-3 py-1 font-body text-body-sm text-on-surface"
                  >
                    {h}
                  </li>
                ))}
              </ul>
              <div className="pt-2 mt-auto">
                <Link
                  to={`/packages/${dest.relatedPackageSlug}`}
                  className="inline-flex items-center gap-1.5 font-label text-label-md text-navy hover:text-royal-blue transition-colors"
                >
                  <span>See matching package</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
