import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, ChevronDown, Heart, Minus, Plus, Star, Trash2 } from 'lucide-react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, toDate, formatOrderDate } from '@/src/lib/firebase';
import { useStore } from '@/src/context/StoreContext';
import { ProductArtwork } from '@/src/components/ProductArtwork';
import { ProductCard } from '@/src/components/ProductCard';
import { formatCurrency, Review } from '@/src/types/store';

export function ProductDetailView() {
  const {
    products,
    selectedProductId,
    navigate,
    addToBag,
    isWishlisted,
    toggleWishlist,
    user,
    isAdmin,
    signIn,
    showToast,
  } = useStore();

  const product = products.find((p) => p.id === selectedProductId) ?? products[0];

  const [selectedVariant, setSelectedVariant] = useState(product?.variants[0] ?? 'Standard');
  const [qty, setQty] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<'details' | 'care' | 'shipping' | null>('details');

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] ?? 'Standard');
      setQty(1);
    }
  }, [product?.id]);

  // Fetch public reviews for Firestore-backed products
  useEffect(() => {
    if (!product || !product.isFromFirestore) {
      setReviews([]);
      return;
    }
    let cancelled = false;
    setReviewsLoading(true);
    const path = `products/${product.id}/reviews`;
    getDocs(query(collection(db, path), limit(30)))
      .then((snap) => {
        if (cancelled) return;
        const list: Review[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            productId: String(data.productId ?? product.id),
            authorId: String(data.authorId ?? ''),
            authorName: String(data.authorName ?? 'Client'),
            rating: Number(data.rating ?? 5),
            title: String(data.title ?? ''),
            comment: String(data.comment ?? ''),
            createdAt: toDate(data.createdAt),
          };
        });
        list.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
        setReviews(list);
      })
      .catch(() => {
        if (!cancelled) setReviews([]);
      })
      .finally(() => {
        if (!cancelled) setReviewsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [product?.id, product?.isFromFirestore]);

  if (!product) return null;

  const saved = isWishlisted(product.id);
  const outOfStock = product.stock <= 0;
  const related = products
    .filter((p) => p.active && p.id !== product.id && p.category === product.category)
    .concat(products.filter((p) => p.active && p.id !== product.id && p.category !== product.category))
    .slice(0, 3);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!product.isFromFirestore) {
      showToast('Reviews activate once this catalog is published in Admin.', 'neutral');
      return;
    }
    if (!user) {
      const ok = await signIn();
      if (!ok) return;
    }
    if (!user) return;
    if (reviewTitle.trim().length < 2 || reviewComment.trim().length < 5) {
      showToast('Please enter a short headline and review.', 'error');
      return;
    }
    const reviewId = `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const path = `products/${product.id}/reviews/${reviewId}`;
    setSubmittingReview(true);
    try {
      await setDoc(doc(db, 'products', product.id, 'reviews', reviewId), {
        id: reviewId,
        productId: product.id,
        authorId: user.uid,
        authorName: (user.displayName || user.email?.split('@')[0] || 'Client').slice(0, 80),
        rating: reviewRating,
        title: reviewTitle.trim().slice(0, 100),
        comment: reviewComment.trim().slice(0, 800),
        createdAt: serverTimestamp(),
      });
      setReviews((prev) => [
        {
          id: reviewId,
          productId: product.id,
          authorId: user.uid,
          authorName: user.displayName || 'Client',
          rating: reviewRating,
          title: reviewTitle.trim(),
          comment: reviewComment.trim(),
          createdAt: new Date(),
        },
        ...prev,
      ]);
      setReviewTitle('');
      setReviewComment('');
      setReviewRating(5);
      showToast('Thank you for sharing your review.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    const path = `products/${product.id}/reviews/${reviewId}`;
    try {
      await deleteDoc(doc(db, 'products', product.id, 'reviews', reviewId));
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      showToast('Review deleted.', 'neutral');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  };

  return (
    <main className="max-w-[1280px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
      {/* Breadcrumb back */}
      <div className="flex items-center gap-2 text-xs text-[#766E62] mb-8">
        <button
          type="button"
          onClick={() => navigate('shop', { category: 'All' })}
          className="inline-flex items-center gap-1.5 hover:text-[#1D1B18] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Shop</span>
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => navigate('shop', { category: product.category })}
          className="hover:text-[#1D1B18] transition-colors cursor-pointer"
        >
          {product.category}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-[#1D1B18] truncate">{product.title}</span>
      </div>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Visual Gallery Left */}
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="aspect-[4/5] w-full bg-[#ECE8E0] overflow-hidden border border-[#D6CFC1]">
            <ProductArtwork
              artworkKey={product.artworkKey}
              imageUrl={product.imageUrl}
              title={product.title}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-[#766E62] tabular-nums">
            <span>SKU: {product.sku}</span>
            <span>{product.origin || 'Small-batch edition'}</span>
          </div>
        </div>

        {/* Sticky Purchase Module Right */}
        <div className="lg:col-span-6 space-y-7">
          <div className="border-b border-[#D6CFC1] pb-6">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8B2B19] mb-2">
              {product.category}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1D1B18] leading-tight mb-3">
              {product.title}
            </h1>
            <div className="flex flex-wrap items-baseline gap-3 tabular-nums">
              <span className="text-2xl font-medium text-[#1D1B18]">
                {formatCurrency(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-base text-[#766E62] line-through">
                  {formatCurrency(product.compareAtPrice)}
                </span>
              )}
              <span className="text-xs text-[#766E62] ml-auto">
                {outOfStock
                  ? 'Currently sold out'
                  : product.stock <= 5
                  ? `Only ${product.stock} left in stock`
                  : `${product.stock} in stock`}
              </span>
            </div>
            {avgRating && (
              <p className="mt-2 text-xs text-[#595248] flex items-center gap-1.5 tabular-nums">
                <Star className="w-3.5 h-3.5 text-[#8B2B19] fill-[#8B2B19]" />
                <span>
                  {avgRating} ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
                </span>
              </p>
            )}
          </div>

          <p className="text-sm sm:text-base text-[#595248] leading-relaxed">
            {product.description}
          </p>

          {/* Variant Selector */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold tracking-wider uppercase text-[#1D1B18]">
              Select Option
            </label>
            <div className="grid grid-cols-1 gap-2">
              {product.variants.map((variant) => {
                const active = selectedVariant === variant;
                return (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`px-4 py-3 text-left text-sm border transition-colors cursor-pointer ${
                      active
                        ? 'border-[#8B2B19] bg-[#F3E8E5]/60 text-[#1D1B18] font-medium'
                        : 'border-[#D6CFC1] bg-[#F6F4EF] text-[#595248] hover:border-[#1D1B18]'
                    }`}
                  >
                    {variant}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + CTA Row */}
          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <div className="inline-flex items-center justify-between border border-[#D6CFC1] bg-[#F6F4EF] h-12 sm:w-32 shrink-0">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="w-10 h-full inline-flex items-center justify-center text-[#1D1B18] hover:bg-[#EFECE5] cursor-pointer"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-sm font-medium tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                disabled={qty >= product.stock}
                className="w-10 h-full inline-flex items-center justify-center text-[#1D1B18] hover:bg-[#EFECE5] disabled:opacity-40 cursor-pointer"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToBag(product, selectedVariant, qty)}
              className="flex-1 h-12 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] transition-colors cursor-pointer disabled:bg-[#766E62] disabled:cursor-not-allowed"
            >
              {outOfStock
                ? 'Out of Stock'
                : `Add to Bag — ${formatCurrency(product.price * qty)}`}
            </button>

            <button
              type="button"
              onClick={() => void toggleWishlist(product)}
              aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
              className={`h-12 w-12 inline-flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                saved
                  ? 'border-[#8B2B19] text-[#8B2B19] bg-[#F3E8E5]/50'
                  : 'border-[#D6CFC1] text-[#595248] hover:border-[#1D1B18] hover:text-[#1D1B18]'
              }`}
            >
              <Heart className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
            </button>
          </div>

          {/* Expandable specs */}
          <div className="border-t border-[#D6CFC1] divide-y divide-[#D6CFC1] pt-2">
            {[
              {
                key: 'details' as const,
                title: 'Material & Dimensions',
                body: (
                  <div className="space-y-1.5 text-sm text-[#595248]">
                    <p><span className="text-[#1D1B18] font-medium">Material:</span> {product.material}</p>
                    {product.dimensions && (
                      <p><span className="text-[#1D1B18] font-medium">Dimensions:</span> {product.dimensions}</p>
                    )}
                    {product.origin && (
                      <p><span className="text-[#1D1B18] font-medium">Production:</span> {product.origin}</p>
                    )}
                  </div>
                ),
              },
              {
                key: 'care' as const,
                title: 'Care Instructions',
                body: (
                  <p className="text-sm text-[#595248] leading-relaxed">
                    {product.careInstructions || 'Treat gently with cool water and mild natural soap. Store dry away from prolonged direct sunlight.'}
                  </p>
                ),
              },
              {
                key: 'shipping' as const,
                title: 'Shipping & Returns',
                body: (
                  <p className="text-sm text-[#595248] leading-relaxed">
                    Orders dispatch within 1–3 business days in protective wrap from Azam Cloth Market, Lahore. Free delivery across Pakistan on orders over Rs. 15,000. Unused shawls may be exchanged within 14 days.
                  </p>
                ),
              },
            ].map((section) => {
              const open = openAccordion === section.key;
              return (
                <div key={section.key} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenAccordion(open ? null : section.key)}
                    className="w-full flex items-center justify-between text-left text-sm font-medium text-[#1D1B18] cursor-pointer"
                  >
                    <span>{section.title}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#766E62] transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {open && <div className="pt-3">{section.body}</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Client Reviews Section */}
      <section className="mt-20 pt-14 border-t border-[#D6CFC1]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-5">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#766E62] mb-2">
                Client Reviews
              </p>
              <h2 className="font-display text-3xl font-medium text-[#1D1B18]">
                Client impressions
              </h2>
            </div>

            {product.isFromFirestore ? (
              <form onSubmit={handleReviewSubmit} className="space-y-4 bg-[#EFECE5] border border-[#D6CFC1] p-6">
                <h3 className="text-sm font-semibold text-[#1D1B18]">Write a review</h3>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-0.5 cursor-pointer"
                      aria-label={`Rate ${star} out of 5`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= reviewRating
                            ? 'text-[#8B2B19] fill-[#8B2B19]'
                            : 'text-[#C7BEB0]'
                        }`}
                      />
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={reviewTitle}
                  onChange={(e) => setReviewTitle(e.target.value)}
                  placeholder="Headline"
                  maxLength={100}
                  className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
                  required
                />
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share how this piece feels and wears in your space..."
                  rows={3}
                  maxLength={800}
                  className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
                  required
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2.5 bg-[#1D1B18] text-[#F6F4EF] text-sm font-medium hover:bg-[#8B2B19] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {submittingReview ? 'Submitting...' : user ? 'Publish Review' : 'Sign In & Review'}
                </button>
              </form>
            ) : (
              <p className="text-sm text-[#766E62] leading-relaxed">
                Verified client reviews are saved to the live store database once the starter catalog is published from the Admin console.
              </p>
            )}
          </div>

          <div className="lg:col-span-7">
            {reviewsLoading ? (
              <p className="text-sm text-[#766E62]">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <div className="py-10 border-t border-b border-[#D6CFC1]">
                <p className="text-sm text-[#766E62]">
                  No reviews yet for this piece. Be the first client to share an impression.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#D6CFC1] border-t border-b border-[#D6CFC1]">
                {reviews.map((rev) => (
                  <article key={rev.id} className="py-6 space-y-2">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-1 mb-1.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= rev.rating
                                  ? 'text-[#8B2B19] fill-[#8B2B19]'
                                  : 'text-[#CFC7B7]'
                              }`}
                            />
                          ))}
                        </div>
                        <h3 className="text-sm font-semibold text-[#1D1B18]">{rev.title}</h3>
                      </div>
                      {(isAdmin || user?.uid === rev.authorId) && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteReview(rev.id)}
                          className="text-[#766E62] hover:text-[#8B2B19] p-1 cursor-pointer"
                          aria-label="Delete review"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-[#595248] leading-relaxed">{rev.comment}</p>
                    <p className="text-xs text-[#766E62]">
                      {rev.authorName} · {formatOrderDate(rev.createdAt)}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Related Objects */}
      <section className="mt-20 pt-14 border-t border-[#D6CFC1]">
        <h2 className="font-display text-3xl font-medium text-[#1D1B18] mb-8">
          More shawls from Qureshi Shawl House
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </main>
  );
}
