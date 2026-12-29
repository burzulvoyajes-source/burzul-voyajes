import { Link } from 'react-router-dom';
import { BRAND, NAV_LINKS } from '../data/voyajesData';
import SocialLinks from './SocialLinks';

export default function Footer() {
  return (
    <footer className="bg-navy text-white border-t-4 border-gold px-4 md:px-6 pt-10 pb-36 md:pb-12">
      <div className="mx-auto max-w-6xl flex flex-col gap-6 md:grid md:grid-cols-12 md:gap-8">
        <div className="md:col-span-4 flex flex-col gap-4">
          <Link to="/" className="flex items-center gap-3 self-start">
            <span className="bg-white rounded-lg p-2 inline-flex shrink-0 shadow-xs">
              <img
                src={BRAND.logo}
                alt={BRAND.logoAlt}
                className="h-16 w-auto object-contain"
              />
            </span>
            <span className="font-display font-bold text-xl tracking-wide text-white uppercase">
              {BRAND.name}
            </span>
          </Link>
          <p className="font-body text-body-sm text-white/80 max-w-xs">
            {BRAND.name} — {BRAND.tagline}. Thoughtfully planned Kashmir and Ladakh journeys from
            our local desk in Srinagar.
          </p>
          <SocialLinks variant="dark" />
        </div>

        <div className="md:col-span-4 flex flex-col gap-2">
          <h3 className="font-title text-title-lg text-white">Quick Links</h3>
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="font-body text-body-sm text-white/85 hover:text-gold transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="md:col-span-4 flex flex-col gap-2">
          <h3 className="font-title text-title-lg text-white">{BRAND.deskHeading}</h3>
          <p className="font-body text-body-sm text-white/85">{BRAND.address}</p>
          <a
            href={BRAND.phonePrimaryHref}
            className="font-body text-body-sm text-white/85 hover:text-gold transition-colors tabular-nums"
          >
            {BRAND.phonePrimary}
          </a>
          <a
            href={BRAND.phoneSecondaryHref}
            className="font-body text-body-sm text-white/85 hover:text-gold transition-colors tabular-nums"
          >
            {BRAND.phoneSecondary}
          </a>
          <a
            href={BRAND.emailHref}
            className="font-body text-body-sm text-white/85 hover:text-gold transition-colors"
          >
            {BRAND.email}
          </a>
        </div>

        <div className="md:col-span-12 pt-4 border-t border-white/15 flex flex-col items-start sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 pr-16 md:pr-0">
          <p className="font-body text-body-sm text-white/75">{BRAND.footerCredit}</p>
          <Link
            to="/admin"
            className="font-body text-body-sm text-white/85 underline underline-offset-4 hover:text-gold transition-colors"
          >
            Admin Rate Manager
          </Link>
        </div>
      </div>
    </footer>
  );
}
