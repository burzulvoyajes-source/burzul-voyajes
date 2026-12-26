import { ArrowRight, Menu, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { BRAND, NAV_LINKS } from '../data/voyajesData';

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const isRouteActive = (to: string) => {
    if (to === '/') return pathname === '/';
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  return (
    <>
      {/* Top Bar */}
      <div className="bg-navy text-on-primary">
        <div className="mx-auto max-w-6xl py-2 px-4 md:px-6 flex items-center justify-between gap-2">
          <p className="font-body text-body-sm text-on-primary/90">{BRAND.topBarText}</p>
          <Link
            to="/#quick-enquiry"
            className="inline-flex items-center gap-1 font-label text-label-sm text-gold hover:text-gold/85 transition-colors"
          >
            <span>{BRAND.topBarCta}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-outline-variant/60 shadow-sm">
        <div className="mx-auto max-w-6xl xl:max-w-7xl px-4 md:px-6 py-2 flex items-center justify-between gap-3">
          <Link
            to="/"
            className="flex items-center gap-2.5 sm:gap-3 shrink-0 min-w-0"
            aria-label={BRAND.logoAlt}
          >
            <img
              src={BRAND.logo}
              alt={BRAND.logoAlt}
              className="h-14 sm:h-16 md:h-[72px] w-auto object-contain shrink-0"
            />
            <div className="flex flex-col leading-tight">
              <span className="font-display font-bold text-lg sm:text-xl xl:text-2xl tracking-wide text-navy uppercase whitespace-nowrap">
                {BRAND.name}
              </span>
              <span className="hidden sm:block font-body text-xs text-on-surface-variant whitespace-nowrap">
                Srinagar, Kashmir
              </span>
            </div>
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1">
            {NAV_LINKS.map((link) => {
              const active = isRouteActive(link.to);
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={`rounded-full px-2 xl:px-3 py-2 font-label text-[13px] xl:text-label-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-soft-slate text-navy'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-navy'
                  }`}
                >
                  {link.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/#quick-enquiry"
              className="inline-flex items-center justify-center rounded-full bg-gold text-navy px-4 xl:px-5 py-2.5 font-label text-label-md shadow-sm hover:bg-gold/90 transition-colors whitespace-nowrap"
            >
              Book Now
            </Link>
            <button
              id="mobile-menu-btn"
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-outline-variant text-navy hover:bg-soft-slate transition-colors"
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div
            id="mobile-menu"
            className="lg:hidden border-t border-outline-variant/60 bg-white px-4 py-4"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
              {NAV_LINKS.map((link) => {
                const active = isRouteActive(link.to);
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={() => setMenuOpen(false)}
                    className={`rounded-lg px-3.5 py-3 font-label text-label-lg transition-colors ${
                      active
                        ? 'bg-soft-slate text-navy'
                        : 'text-on-surface-variant hover:bg-surface-container-low hover:text-navy'
                    }`}
                  >
                    {link.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
