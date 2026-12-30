import { useState } from 'react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { ViewName } from '@/src/types/store';

export function Header() {
  const { view, navigate, cartCount, setBagOpen, isAdmin } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { label: string; view: ViewName }[] = [
    { label: 'Shop', view: 'shop' },
    { label: 'Our House', view: 'craft' },
    { label: 'Orders', view: 'orders' },
    { label: 'Account', view: 'account' },
    ...(isAdmin ? [{ label: 'Admin', view: 'admin' as ViewName }] : []),
  ];

  const handleNav = (target: ViewName) => {
    navigate(target, target === 'shop' ? { category: 'All' } : undefined);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F6F4EF]/95 backdrop-blur-sm border-b border-[#D6CFC1]">
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="font-display text-xl sm:text-2xl font-semibold tracking-[0.04em] text-[#1D1B18] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#8B2B19] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2B19] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F4EF]"
          aria-label="Qureshi Shawl House Home"
        >
          Qureshi Shawl House
        </button>

        {/* Zone 2: 4–5 single-line navigation links */}
        <nav
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#595248]"
          aria-label="Primary navigation"
        >
          {navItems.map((item) => {
            const active =
              view === item.view || (item.view === 'shop' && view === 'product');
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2B19] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F4EF] ${
                  active
                    ? 'text-[#8B2B19] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[1.5px] after:bg-[#8B2B19]'
                    : 'hover:text-[#1D1B18]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single primary action (Shopping Bag) + mobile menu toggle */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#1D1B18] text-[#F6F4EF] text-sm font-medium hover:bg-[#8B2B19] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2B19] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F4EF]"
            aria-label={`Open shopping bag with ${cartCount} items`}
          >
            <ShoppingBag className="w-4 h-4" strokeWidth={1.6} />
            <span>Bag ({cartCount})</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[#1D1B18] hover:text-[#8B2B19] cursor-pointer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down nav */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#D6CFC1] bg-[#F6F4EF] px-5 py-4 space-y-1">
          {navItems.map((item) => {
            const active = view === item.view;
            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleNav(item.view)}
                className={`block w-full text-left py-2.5 text-base font-medium border-b border-[#E6E1D7] last:border-b-0 ${
                  active ? 'text-[#8B2B19]' : 'text-[#1D1B18]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}
    </header>
  );
}
