import { ArrowRight } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { ProductCard } from '@/src/components/ProductCard';
import { BUSINESS_INFO, PRODUCT_CATEGORIES, SCHEMA_LIMITS, formatCurrency } from '@/src/types/store';

export function HomeView() {
  const { products, navigate } = useStore();
  const activeProducts = products.filter((p) => p.active);
  const featured = activeProducts.filter((p) => p.featured).slice(0, 6);
  const displayFeatured = featured.length > 0 ? featured : activeProducts.slice(0, 6);

  return (
    <main>
      {/* Section 1: Asymmetric Split Hero showcasing authentic QHS crest */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-10 sm:pt-14 pb-20 sm:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center py-4 lg:py-10">
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#8B2B19] mb-5">
              {BUSINESS_INFO.tagline}
            </p>
            <h1 className="font-display text-[clamp(2.5rem,4.6vw,4.15rem)] leading-[1.06] font-medium text-[#1D1B18] [text-wrap:balance] mb-6">
              Kashmiri, Pashmina, Jamawar &amp; Plain Shawls.
            </h1>
            <p className="text-base text-[#595248] leading-relaxed max-w-lg mb-8">
              {BUSINESS_INFO.specialtyLine}. Trusted craftsmanship delivered nationwide from Azam Cloth Market, Lahore.
            </p>

            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => navigate('shop', { category: 'All' })}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Shop Shawls</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
              </button>
              <button
                type="button"
                onClick={() => navigate('craft')}
                className="text-sm font-medium text-[#1D1B18] border-b border-[#1D1B18]/40 pb-0.5 hover:text-[#8B2B19] hover:border-[#8B2B19] transition-colors cursor-pointer whitespace-nowrap"
              >
                Visit Lahore showroom
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="w-full bg-[#F6F4EF] border border-[#D6CFC1] p-8 sm:p-12 flex flex-col items-center justify-between min-h-[380px] lg:min-h-[480px]">
              <div className="w-full flex items-center justify-between text-xs text-[#766E62]">
                <span>{BUSINESS_INFO.name}</span>
                <span>Lahore</span>
              </div>

              <div className="my-6 flex items-center justify-center flex-1">
                <img
                  src="/assets/aistudio/logo_a598f542.jpeg"
                  alt="Qureshi Shawl House QHS crest"
                  className="w-full max-w-[380px] h-auto crest-blend"
                />
              </div>

              <div className="w-full pt-5 border-t border-[#E6E1D7] flex items-center justify-between text-xs text-[#595248] gap-4">
                <span>24/A, Akbar Block, Azam Cloth Market</span>
                <span className="tabular-nums whitespace-nowrap">{BUSINESS_INFO.mobilePrimary}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width quiet assurance strip below hero split */}
        <div className="mt-12 pt-8 border-t border-[#D6CFC1] grid grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div>
            <p className="font-medium text-[#1D1B18] mb-1">Free delivery</p>
            <p className="text-xs text-[#766E62] tabular-nums">
              On orders above {formatCurrency(SCHEMA_LIMITS.FREE_SHIPPING_THRESHOLD)}
            </p>
          </div>
          <div>
            <p className="font-medium text-[#1D1B18] mb-1">Payment options</p>
            <p className="text-xs text-[#766E62]">Cash on Delivery &amp; bank transfer</p>
          </div>
          <div>
            <p className="font-medium text-[#1D1B18] mb-1">Direct showroom line</p>
            <p className="text-xs text-[#766E62] tabular-nums">
              {BUSINESS_INFO.mobilePrimary} · {BUSINESS_INFO.landline}
            </p>
          </div>
          <div>
            <p className="font-medium text-[#1D1B18] mb-1">First-order code</p>
            <p className="text-xs text-[#766E62]">Save 10% with QHS10 at bag</p>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Shawls (3-column gallery grid) */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 sm:py-20 border-t border-[#D6CFC1]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#766E62] mb-2">
              Featured Shawls
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1D1B18]">
              Selected weaves for the season
            </h2>
          </div>

          <button
            type="button"
            onClick={() => navigate('shop', { category: 'All' })}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1D1B18] hover:text-[#8B2B19] transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <span>View all {activeProducts.length} shawls</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {displayFeatured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Section 3: Shawl Category Index & Showroom */}
      <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-16 sm:py-24 border-t border-[#D6CFC1]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#766E62]">
              Azam Cloth Market, Lahore
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#1D1B18] [text-wrap:balance]">
              Every weave chosen for drape, warmth, and honest finish.
            </h2>
            <p className="text-sm sm:text-base text-[#595248] leading-relaxed">
              Under the guidance of {BUSINESS_INFO.proprietor}, Qureshi Shawl House serves retail clients, families, and bridal trousseau shoppers with authentic Kashmiri, Pashmina, Jamawar, and fine plain shawls.
            </p>
            <div className="pt-2 text-sm text-[#595248] space-y-1">
              <p className="font-medium text-[#1D1B18]">{BUSINESS_INFO.address}</p>
              <p className="tabular-nums">
                Mobile: {BUSINESS_INFO.mobilePrimary} / {BUSINESS_INFO.mobileSecondary}
              </p>
              <p className="tabular-nums">
                Tel: {BUSINESS_INFO.landline} · {BUSINESS_INFO.email}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('craft')}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#8B2B19] border-b border-[#8B2B19]/40 pb-0.5 hover:border-[#8B2B19] transition-colors cursor-pointer"
            >
              <span>Contact showroom &amp; weave guide</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.6} />
            </button>
          </div>

          <div className="lg:col-span-7 divide-y divide-[#D6CFC1] border-t border-b border-[#D6CFC1]">
            {PRODUCT_CATEGORIES.map((category, index) => {
              const count = activeProducts.filter((p) => p.category === category).length;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => navigate('shop', { category })}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left group cursor-pointer hover:bg-[#EFECE5]/60 px-2 transition-colors"
                >
                  <div className="flex items-baseline gap-5">
                    <span className="text-xs text-[#766E62] tabular-nums">
                      0{index + 1}.
                    </span>
                    <span className="font-display text-2xl text-[#1D1B18] group-hover:text-[#8B2B19] transition-colors">
                      {category}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-[#766E62] tabular-nums">
                    <span>{count} {count === 1 ? 'shawl' : 'shawls'}</span>
                    <ArrowRight className="w-4 h-4 text-[#595248] group-hover:text-[#8B2B19] group-hover:translate-x-1 transition-all" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
