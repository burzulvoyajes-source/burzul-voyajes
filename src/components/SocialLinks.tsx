import { Facebook, Instagram, MapPin, MessageCircle } from 'lucide-react';
import { BRAND, buildWhatsAppUrl } from '../data/voyajesData';

interface SocialLinksProps {
  variant?: 'dark' | 'light';
  showLabels?: boolean;
  className?: string;
}

export default function SocialLinks({
  variant = 'light',
  showLabels = true,
  className = '',
}: SocialLinksProps) {
  const baseClass =
    variant === 'dark'
      ? 'inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 text-white hover:bg-gold hover:text-navy hover:border-gold transition-colors px-3.5 py-2 font-label text-label-sm'
      : 'inline-flex items-center justify-center gap-2 rounded-full border border-outline-variant bg-white text-navy hover:bg-soft-slate hover:border-navy/40 transition-colors px-3.5 py-2 font-label text-label-sm';

  const items = [
    {
      label: 'Instagram',
      href: BRAND.instagramUrl,
      icon: Instagram,
      aria: 'Burzul Voyajes on Instagram',
    },
    {
      label: 'Facebook',
      href: BRAND.facebookUrl,
      icon: Facebook,
      aria: 'Burzul Voyajes on Facebook',
    },
    {
      label: 'Google Maps',
      href: BRAND.googleMapsUrl,
      icon: MapPin,
      aria: 'Burzul Voyajes office on Google Maps',
    },
    {
      label: 'WhatsApp',
      href: buildWhatsAppUrl('Hi Burzul Voyajes, I would like help planning a trip.'),
      icon: MessageCircle,
      aria: 'Chat with Burzul Voyajes on WhatsApp',
    },
  ];

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {items.map((item) => {
        const Icon = item.icon;
        return (
          <a
            key={item.label}
            href={item.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={item.aria}
            className={baseClass}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {showLabels && <span>{item.label}</span>}
          </a>
        );
      })}
    </div>
  );
}
