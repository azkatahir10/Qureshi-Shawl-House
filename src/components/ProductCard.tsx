import { Heart } from 'lucide-react';
import { Product, formatCurrency } from '@/src/types/store';
import { useStore } from '@/src/context/StoreContext';
import { ProductArtwork } from '@/src/components/ProductArtwork';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { navigate, addToBag, isWishlisted, toggleWishlist } = useStore();
  const saved = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;

  return (
    <article className="group flex flex-col">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-[#ECE8E0] mb-4">
        <button
          type="button"
          onClick={() => navigate('product', { productId: product.id })}
          className="block w-full h-full cursor-pointer transition-transform duration-300 ease-out group-hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B2B19]"
          aria-label={`View ${product.title}`}
        >
          <ProductArtwork
            artworkKey={product.artworkKey}
            imageUrl={product.imageUrl}
            title={product.title}
            className="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        </button>

        {/* Wishlist button */}
        <button
          type="button"
          onClick={() => void toggleWishlist(product)}
          aria-label={saved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 inline-flex items-center justify-center bg-[#F6F4EF]/90 transition-colors cursor-pointer ${
            saved ? 'text-[#8B2B19]' : 'text-[#595248] hover:text-[#8B2B19]'
          }`}
        >
          <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} strokeWidth={1.6} />
        </button>

        {/* Subtle single bottom quick-add action on hover (desktop) / always reachable */}
        <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200 hidden sm:block">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addToBag(product, product.variants[0] || 'Standard', 1)}
            className="w-full py-2.5 bg-[#1D1B18]/92 text-[#F6F4EF] text-xs font-medium hover:bg-[#8B2B19] transition-colors cursor-pointer disabled:bg-[#766E62] disabled:cursor-not-allowed"
          >
            {outOfStock ? 'Sold Out' : 'Quick Add to Bag'}
          </button>
        </div>
      </div>

      {/* Unboxed clean metadata following zero-pill discipline */}
      <div className="flex flex-col flex-1">
        <p className="text-xs text-[#766E62] flex items-center gap-1.5 mb-1">
          <span>{product.category}</span>
          {outOfStock ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#8B2B19]">Out of stock</span>
            </>
          ) : product.stock <= 5 ? (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#8F5A1B]">Low stock</span>
            </>
          ) : null}
        </p>

        <button
          type="button"
          onClick={() => navigate('product', { productId: product.id })}
          className="text-left font-medium text-[15px] text-[#1D1B18] group-hover:text-[#8B2B19] transition-colors cursor-pointer leading-snug mb-1.5"
        >
          {product.title}
        </button>

        <div className="mt-auto flex items-baseline gap-2.5 tabular-nums">
          <span className="text-[15px] text-[#1D1B18] font-medium">
            {formatCurrency(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-[#766E62] line-through">
              {formatCurrency(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
