import { MessageCircle, Send, X } from 'lucide-react';
import { FormEvent, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BRAND, buildWhatsAppUrl, PACKAGES } from '../data/voyajesData';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  cta?: { label: string; to?: string; href?: string };
}

const QUICK_REPLIES = [
  'Packages',
  'Best Season',
  'Gondola & Cabs',
  'Pay Advance QR',
  'Office Location',
  'Contact Desk',
];

function getReply(raw: string): Omit<ChatMessage, 'id' | 'sender'> {
  const q = raw.toLowerCase();

  if (q.includes('pay') || q.includes('qr') || q.includes('upi') || q.includes('advance') || q.includes('gpay')) {
    return {
      text: 'You can pay your confirmed booking advance using our official UPI QR code (Google Pay, PhonePe, Paytm, BHIM) and share the screenshot on WhatsApp for your confirmation voucher.',
      cta: { label: 'Open UPI Payment QR', to: '/payments' },
    };
  }

  if (q.includes('map') || q.includes('location') || q.includes('office') || q.includes('address') || q.includes('srinagar')) {
    return {
      text: `Burzul Voyajes Srinagar Desk is located at: ${BRAND.address}. Tap below to open directions in Google Maps.`,
      cta: { label: 'Open Google Maps', href: BRAND.googleMapsUrl },
    };
  }

  if (q.includes('gondola') || q.includes('union') || q.includes('cab') || q.includes('snow chain')) {
    return {
      text: 'Gulmarg Gondola tickets should be booked online in advance on the official portal. In Pahalgam, Sonamarg, and snowy stretches from Tangmarg to Gulmarg, local union cabs or snow-chain vehicles apply as excluded local charges.',
      cta: { label: 'Read Booking Terms', to: '/booking-terms' },
    };
  }

  if (q.includes('season') || q.includes('best time') || q.includes('snow') || q.includes('winter') || q.includes('month')) {
    return {
      text: 'Snow in Gulmarg: Dec–Mar. Blooming gardens & pleasant valleys: Apr–Jun. Golden autumn Chinars: Sep–Nov. Ladakh overland via Zoji La: May–Sep.',
      cta: { label: 'View Destinations', to: '/destinations' },
    };
  }

  if (q.includes('package') || q.includes('price') || q.includes('quote') || q.includes('itinerary') || q.includes('honeymoon') || q.includes('ladakh')) {
    return {
      text: `We offer ${PACKAGES.length} core itineraries including Classic Kashmir (6 Days), Honeymoon Retreat (6 Days), Gulmarg Snow Escape (4 Days), Family Circuits, and Sonamarg & Ladakh Overland (8 Days). All quotes are tailored on request.`,
      cta: { label: 'Browse All Packages', to: '/packages' },
    };
  }

  if (q.includes('insta') || q.includes('facebook') || q.includes('social')) {
    return {
      text: `Follow Burzul Voyajes on Instagram (${BRAND.instagramHandle}) and Facebook for Kashmir trip updates, or reach our desk directly on WhatsApp or call ${BRAND.phonePrimary}.`,
      cta: { label: 'Follow on Instagram', href: BRAND.instagramUrl },
    };
  }

  if (q.includes('contact') || q.includes('phone') || q.includes('call') || q.includes('email') || q.includes('whatsapp')) {
    return {
      text: `Call our Srinagar desk on ${BRAND.phonePrimary} / ${BRAND.phoneSecondary}, email ${BRAND.email}, or message us on WhatsApp for quick quotes.`,
      cta: { label: 'Open Contact Page', to: '/contact' },
    };
  }

  return {
    text: `Thanks for messaging Burzul Voyajes! For a custom quote on "${raw.trim()}", our Srinagar desk replies fastest on WhatsApp or via the enquiry form.`,
    cta: {
      label: 'Send on WhatsApp',
      href: buildWhatsAppUrl(`Hi Burzul Voyajes, I have a question: ${raw.trim()}`),
    },
  };
}

export default function TripAssistantWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Welcome to Burzul Voyajes! Ask me about Kashmir & Ladakh packages, best seasons, Gondola tickets, UPI payment QR, or our Srinagar office.',
    },
  ]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  const sendMessage = (text: string) => {
    const clean = text.trim();
    if (!clean) return;

    const reply = getReply(clean);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: clean },
      { id: `b-${Date.now() + 1}`, sender: 'bot', ...reply },
    ]);
    setInput('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    sendMessage(input);
  };

  return (
    <>
      {open && (
        <div
          role="dialog"
          aria-label="Burzul Voyajes Trip Assistant"
          className="fixed bottom-36 md:bottom-22 right-4 md:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-2xl bg-white border border-outline-variant shadow-2xl overflow-hidden flex flex-col max-h-[68vh]"
        >
          {/* Header */}
          <div className="bg-navy text-white px-4 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="bg-white rounded-md p-1 shrink-0">
                <img src={BRAND.logo} alt={BRAND.name} className="h-7 w-auto object-contain" />
              </span>
              <div className="min-w-0">
                <p className="font-title text-sm font-bold leading-tight truncate">
                  Burzul Voyajes Assistant
                </p>
                <p className="font-body text-[11px] text-white/80 truncate">
                  Instant Trip Help • Srinagar Desk
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close trip assistant"
              className="p-1.5 rounded-full hover:bg-white/15 transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-surface-container-low">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-1.5 ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`rounded-2xl px-3.5 py-2.5 font-body text-body-sm max-w-[88%] ${
                    msg.sender === 'user'
                      ? 'bg-navy text-white rounded-br-sm'
                      : 'bg-white border border-outline-variant/60 text-on-surface rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
                {msg.cta &&
                  (msg.cta.to ? (
                    <Link
                      to={msg.cta.to}
                      onClick={() => setOpen(false)}
                      className="rounded-full bg-gold text-navy px-3.5 py-1.5 font-label text-label-sm hover:bg-gold/90 transition-colors"
                    >
                      {msg.cta.label}
                    </Link>
                  ) : (
                    <a
                      href={msg.cta.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-gold text-navy px-3.5 py-1.5 font-label text-label-sm hover:bg-gold/90 transition-colors"
                    >
                      {msg.cta.label}
                    </a>
                  ))}
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Quick Chips */}
          <div className="px-3 pt-2.5 pb-1.5 bg-white border-t border-outline-variant/40 flex flex-wrap gap-1.5">
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="rounded-full bg-soft-slate text-navy px-2.5 py-1 font-label text-[11px] hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSubmit}
            className="p-3 bg-white flex items-center gap-2 border-t border-outline-variant/40"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about packages, QR, maps..."
              className="flex-1 rounded-full border border-outline-variant bg-white px-3.5 py-2 font-body text-body-sm text-on-surface focus:border-navy focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-navy text-white hover:bg-royal-blue transition-colors shrink-0 cursor-pointer"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close Trip Assistant' : 'Open Trip Assistant'}
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 inline-flex items-center gap-2 rounded-full bg-navy text-white px-4 py-3 font-label text-label-md shadow-lg border-2 border-gold hover:bg-royal-blue transition-colors cursor-pointer"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-5 w-5 text-gold" aria-hidden="true" />
        )}
        <span className="hidden sm:inline">{open ? 'Close' : 'Trip Help'}</span>
      </button>
    </>
  );
}
