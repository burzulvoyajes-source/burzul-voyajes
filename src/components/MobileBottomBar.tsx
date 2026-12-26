import { Phone } from 'lucide-react';
import { BRAND } from '../data/voyajesData';

export default function MobileBottomBar() {
  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-outline-variant shadow-lg px-4 py-3 grid grid-cols-2 gap-3">
      <a
        href={BRAND.phonePrimaryHref}
        className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-navy text-white px-4 py-3 font-label text-label-md hover:bg-royal-blue transition-colors"
      >
        <Phone className="h-[18px] w-[18px]" aria-hidden="true" />
        <span>Call</span>
      </a>
      <a
        href={BRAND.whatsappBase}
        target="_blank"
        rel="noopener noreferrer"
        className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-gold text-navy px-4 py-3 font-label text-label-md hover:bg-gold/90 transition-colors"
      >
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
