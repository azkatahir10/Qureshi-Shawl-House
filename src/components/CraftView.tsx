import { ArrowRight, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { BUSINESS_INFO } from '@/src/types/store';

export function CraftView() {
  const { navigate } = useStore();

  const weaves = [
    {
      num: '01.',
      title: 'Kashmiri Shawls',
      body: 'Classic Kani-patterned and Sozni-bordered weaves prized for balanced warmth, timeless paisley composition, and heirloom durability.',
    },
    {
      num: '02.',
      title: 'Pashmina Wraps',
      body: 'Lightweight, silky-soft wool drapes finished with hand-twisted fringes — suited to both evening elegance and everyday winter comfort.',
    },
    {
      num: '03.',
      title: 'Jamawar Shawls',
      body: 'Richly patterned full-body brocade and antique-gold bordered shawls tailored for bridal trousseaus, nikah gatherings, and festive gifting.',
    },
    {
      num: '04.',
      title: 'Plain & Men’s Shawls',
      body: 'Clean solid wool and brushed twill staples alongside extra-wide men’s bordered doshalas for formal sherwanis, waistcoats, and daily winter wear.',
    },
  ];

  return (
    <main className="max-w-[1280px] mx-auto px-5 sm:px-8 py-14 sm:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start pb-16 border-b border-[#D6CFC1]">
        <div className="lg:col-span-7 space-y-6">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8B2B19]">
            {BUSINESS_INFO.tagline}
          </p>
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1D1B18] leading-[1.08] [text-wrap:balance]">
            {BUSINESS_INFO.name}
          </h1>
          <p className="text-base text-[#595248] leading-relaxed max-w-2xl">
            {BUSINESS_INFO.specialtyLine}. Serving clients from the heart of Azam Cloth Market in Lahore with personal care, transparent fabric guidance, and nationwide delivery.
          </p>
        </div>

        <div className="lg:col-span-5 bg-[#EFECE5] border border-[#D6CFC1] p-8 sm:p-10 space-y-5">
          <img
            src="/assets/aistudio/logo_a598f542.jpeg"
            alt="Qureshi Shawl House QHS crest"
            className="w-40 h-auto crest-blend"
          />
          <div className="space-y-3 pt-2 border-t border-[#D6CFC1] text-sm text-[#595248]">
            <p className="font-display text-2xl text-[#1D1B18]">{BUSINESS_INFO.proprietor}</p>
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#8B2B19] shrink-0 mt-0.5" />
              <span>{BUSINESS_INFO.address}</span>
            </div>
            <div className="flex items-start gap-2.5 tabular-nums">
              <Phone className="w-4 h-4 text-[#8B2B19] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p>Mobile: {BUSINESS_INFO.mobilePrimary} / {BUSINESS_INFO.mobileSecondary}</p>
                <p>Tel: {BUSINESS_INFO.landline}</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-[#8B2B19] shrink-0" />
              <a
                href={`mailto:${BUSINESS_INFO.email}`}
                className="hover:text-[#8B2B19] transition-colors"
              >
                {BUSINESS_INFO.email}
              </a>
            </div>
          </div>
          <div className="pt-2 flex flex-wrap gap-3">
            <a
              href={`tel:${BUSINESS_INFO.mobilePrimary.replace(/-/g, '')}`}
              className="px-4 py-2 bg-[#1D1B18] text-[#F6F4EF] text-xs font-medium hover:bg-[#8B2B19] transition-colors"
            >
              Call Now
            </a>
            <a
              href={BUSINESS_INFO.whatsappLink}
              target="_blank"
              rel="noreferrer"
              className="px-4 py-2 border border-[#1D1B18] text-[#1D1B18] text-xs font-medium hover:bg-[#1D1B18] hover:text-[#F6F4EF] transition-colors"
            >
              WhatsApp Showroom
            </a>
          </div>
        </div>
      </div>

      {/* Shawl Specialties */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-x-14 gap-y-12 py-16">
        {weaves.map((item) => (
          <div key={item.num} className="space-y-3 border-t border-[#D6CFC1] pt-6">
            <span className="text-xs text-[#8B2B19] tabular-nums">{item.num}</span>
            <h2 className="font-display text-2xl font-medium text-[#1D1B18]">
              {item.title}
            </h2>
            <p className="text-sm sm:text-base text-[#595248] leading-relaxed">
              {item.body}
            </p>
          </div>
        ))}
      </section>

      <section className="border-t border-[#D6CFC1] pt-14 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <h2 className="font-display text-3xl font-medium text-[#1D1B18] mb-2">
            Browse available shawls online
          </h2>
          <p className="text-sm text-[#766E62]">
            Order for Cash on Delivery across Pakistan or call us directly for bulk &amp; bridal inquiries.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('shop', { category: 'All' })}
          className="inline-flex items-center gap-2 px-7 py-3 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Shop shawls</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </main>
  );
}
