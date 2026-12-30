import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { ProductCard } from '@/src/components/ProductCard';
import { PRODUCT_CATEGORIES, ProductCategory } from '@/src/types/store';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'title';

export function ShopView() {
  const { products, selectedCategory, setSelectedCategory, catalogLoading } = useStore();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (!p.active) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (inStockOnly && p.stock <= 0) return false;
      if (q) {
        const hay = `${p.title} ${p.category} ${p.material} ${p.sku} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    switch (sort) {
      case 'price-asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      case 'title':
        sorted.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        sorted.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return sorted;
  }, [products, selectedCategory, search, sort, inStockOnly]);

  const categories: (ProductCategory | 'All')[] = ['All', ...PRODUCT_CATEGORIES];

  return (
    <main className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
      {/* Header */}
      <div className="mb-10 pb-8 border-b border-[#D6CFC1]">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#766E62] mb-2">
          Qureshi Shawl House Catalog
        </p>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <h1 className="font-display text-4xl sm:text-5xl font-medium text-[#1D1B18]">
            {selectedCategory === 'All' ? 'All Shawls' : selectedCategory}
          </h1>
          <p className="text-sm text-[#766E62] tabular-nums">
            Showing {filtered.length} {filtered.length === 1 ? 'shawl' : 'shawls'}
          </p>
        </div>
      </div>

      {/* Interactive Toolbar: Category tabs + Search + Sort */}
      <div className="flex flex-col gap-5 mb-10">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1D1B18] text-[#F6F4EF]'
                    : 'bg-[#EFECE5] text-[#595248] hover:text-[#1D1B18] hover:bg-[#E6E1D7]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 justify-between">
          {/* Search input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#766E62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search Kashmiri, Pashmina, Jamawar, color, or SKU..."
              aria-label="Search catalog"
              className="w-full pl-10 pr-9 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] placeholder:text-[#766E62] focus:outline-none focus:border-[#8B2B19]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#766E62] hover:text-[#1D1B18] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs text-[#595248] cursor-pointer select-none whitespace-nowrap">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#8B2B19]"
              />
              <span>In stock only</span>
            </label>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              aria-label="Sort products"
              className="px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-xs font-medium text-[#1D1B18] focus:outline-none focus:border-[#8B2B19] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="title">Alphabetical</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results grid */}
      {catalogLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="animate-pulse">
              <div className="aspect-[4/5] bg-[#E6E1D7] mb-4" />
              <div className="h-3 w-20 bg-[#E6E1D7] mb-2" />
              <div className="h-4 w-48 bg-[#E6E1D7] mb-2" />
              <div className="h-4 w-16 bg-[#E6E1D7]" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-20 text-center border border-[#D6CFC1] bg-[#EFECE5]/60">
          <p className="font-display text-2xl text-[#1D1B18] mb-2">No shawls match your search</p>
          <p className="text-sm text-[#766E62] mb-6">
            Try clearing filters or browsing all categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setSelectedCategory('All');
              setInStockOnly(false);
            }}
            className="px-6 py-2.5 bg-[#1D1B18] text-[#F6F4EF] text-sm font-medium hover:bg-[#8B2B19] transition-colors cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}
