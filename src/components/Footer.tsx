import { FormEvent, useState } from 'react';
import { useStore } from '@/src/context/StoreContext';
import { BUSINESS_INFO, PRODUCT_CATEGORIES } from '@/src/types/store';

interface FooterProps {
  onOpenPolicy: (policy: 'shipping' | 'returns' | 'privacy' | 'terms') => void;
}

export function Footer({ onOpenPolicy }: FooterProps) {
  const { navigate, subscribeNewsletter, user, signIn } = useStore();
  const [email, setEmail] = useState(user?.email ?? '');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      const ok = await signIn();
      if (!ok) return;
    }
    setSubmitting(true);
    try {
      const saved = await subscribeNewsletter(email || user?.email || '');
      if (saved) setEmail('');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-[#EFECE5] border-t border-[#D6CFC1] mt-24">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          {/* Brand column */}
          <div className="md:col-span-4 space-y-4">
            <img
              src="/assets/aistudio/logo_a598f542.jpeg"
              alt="Qureshi Shawl House QHS crest"
              className="w-24 h-auto crest-blend"
            />
            <div>
              <p className="font-display text-xl font-medium text-[#1D1B18]">
                {BUSINESS_INFO.name}
              </p>
              <p className="text-xs italic text-[#8B2B19]">{BUSINESS_INFO.tagline}</p>
            </div>
            <div className="text-xs text-[#595248] leading-relaxed space-y-1">
              <p>{BUSINESS_INFO.address}</p>
              <p className="tabular-nums">
                Mobile: {BUSINESS_INFO.mobilePrimary} / {BUSINESS_INFO.mobileSecondary}
              </p>
              <p className="tabular-nums">Tel: {BUSINESS_INFO.landline}</p>
              <p>
                <a
                  href={`mailto:${BUSINESS_INFO.email}`}
                  className="hover:text-[#8B2B19] transition-colors"
                >
                  {BUSINESS_INFO.email}
                </a>
              </p>
            </div>
          </div>

          {/* Shawl Categories */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#1D1B18]">
              Shawls
            </h3>
            <ul className="space-y-2.5 text-sm text-[#595248]">
              {PRODUCT_CATEGORIES.map((category) => (
                <li key={category}>
                  <button
                    type="button"
                    onClick={() => navigate('shop', { category })}
                    className="hover:text-[#8B2B19] transition-colors cursor-pointer"
                  >
                    {category}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Client care */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#1D1B18]">
              Client Care
            </h3>
            <ul className="space-y-2.5 text-sm text-[#595248]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('orders')}
                  className="hover:text-[#8B2B19] transition-colors cursor-pointer"
                >
                  Track an order
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('shipping')}
                  className="hover:text-[#8B2B19] transition-colors cursor-pointer"
                >
                  Shipping &amp; delivery
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onOpenPolicy('returns')}
                  className="hover:text-[#8B2B19] transition-colors cursor-pointer"
                >
                  Returns &amp; exchanges
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('craft')}
                  className="hover:text-[#8B2B19] transition-colors cursor-pointer"
                >
                  Showroom &amp; contact
                </button>
              </li>
            </ul>
          </div>

          {/* Seasonal dispatches */}
          <div className="md:col-span-4 space-y-4">
            <h3 className="text-xs font-semibold tracking-wider uppercase text-[#1D1B18]">
              New Arrival Alerts
            </h3>
            <p className="text-sm text-[#595248] leading-relaxed">
              Receive updates when fresh Kashmiri, Pashmina, and Jamawar shawls arrive at our Lahore showroom. Use code <span className="font-semibold text-[#1D1B18]">QHS10</span> for 10% off your first order.
            </p>
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={user?.email || 'Your email address'}
                aria-label="Email address for new arrival alerts"
                className="flex-1 min-w-0 px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] placeholder:text-[#766E62] focus:outline-none focus:border-[#8B2B19]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Saving...' : 'Subscribe'}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-[#D6CFC1] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#766E62]">
          <p>© {new Date().getFullYear()} {BUSINESS_INFO.name}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => onOpenPolicy('privacy')}
              className="hover:text-[#1D1B18] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicy('terms')}
              className="hover:text-[#1D1B18] transition-colors cursor-pointer"
            >
              Terms of Sale
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
