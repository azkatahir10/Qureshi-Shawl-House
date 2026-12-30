import { FormEvent, useState } from 'react';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { ProductArtwork } from '@/src/components/ProductArtwork';
import { formatCurrency, SCHEMA_LIMITS } from '@/src/types/store';

export function BagDrawer() {
  const {
    bagOpen,
    setBagOpen,
    cart,
    updateBagQty,
    removeFromBag,
    subtotal,
    discount,
    shippingFee,
    total,
    promoCode,
    applyPromoCode,
    removePromoCode,
    navigate,
  } = useStore();

  const [codeInput, setCodeInput] = useState('');

  if (!bagOpen) return null;

  const netSubtotal = subtotal - discount;
  const remainingForFreeShipping = Math.max(
    0,
    SCHEMA_LIMITS.FREE_SHIPPING_THRESHOLD - netSubtotal
  );
  const progressPct = Math.min(
    100,
    (netSubtotal / SCHEMA_LIMITS.FREE_SHIPPING_THRESHOLD) * 100
  );

  const handlePromo = (e: FormEvent) => {
    e.preventDefault();
    if (!codeInput.trim()) return;
    if (applyPromoCode(codeInput)) {
      setCodeInput('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Shopping bag">
      {/* Backdrop */}
      <button
        type="button"
        onClick={() => setBagOpen(false)}
        aria-label="Close shopping bag"
        className="absolute inset-0 bg-[#1D1B18]/40 cursor-pointer"
      />

      {/* Drawer panel */}
      <aside className="relative z-10 w-full max-w-md bg-[#F6F4EF] border-l border-[#D6CFC1] h-full flex flex-col">
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#D6CFC1]">
          <h2 className="font-display text-2xl font-medium text-[#1D1B18] tabular-nums">
            Your Bag ({cart.reduce((s, i) => s + i.quantity, 0)})
          </h2>
          <button
            type="button"
            onClick={() => setBagOpen(false)}
            className="w-9 h-9 inline-flex items-center justify-center text-[#595248] hover:text-[#1D1B18] cursor-pointer"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {cart.length > 0 && (
          <div className="px-6 py-3.5 bg-[#EFECE5] border-b border-[#D6CFC1]">
            <p className="text-xs text-[#595248] mb-2 tabular-nums">
              {remainingForFreeShipping > 0
                ? `Add ${formatCurrency(remainingForFreeShipping)} more for complimentary insured shipping.`
                : 'Your order qualifies for complimentary insured shipping.'}
            </p>
            <div className="w-full h-1 bg-[#D6CFC1] overflow-hidden">
              <div
                className="h-full bg-[#8B2B19] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Line items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-[#E6E1D7]">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <img
                src="/assets/aistudio/logo_a598f542.jpeg"
                alt="QHS crest"
                className="w-16 h-auto mx-auto opacity-75 crest-blend"
              />
              <p className="font-display text-xl text-[#1D1B18]">Your bag is empty</p>
              <p className="text-sm text-[#766E62]">
                Explore Kashmiri, Pashmina, Jamawar, and plain shawls from Azam Cloth Market, Lahore.
              </p>
              <button
                type="button"
                onClick={() => {
                  setBagOpen(false);
                  navigate('shop', { category: 'All' });
                }}
                className="inline-flex px-6 py-2.5 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] transition-colors cursor-pointer"
              >
                Browse collection
              </button>
            </div>
          ) : (
            cart.map((item) => (
              <div key={`${item.productId}-${item.variant}`} className="py-5 first:pt-0 flex gap-4">
                <button
                  type="button"
                  onClick={() => {
                    setBagOpen(false);
                    navigate('product', { productId: item.productId });
                  }}
                  className="w-20 h-24 shrink-0 overflow-hidden bg-[#ECE8E0] cursor-pointer"
                >
                  <ProductArtwork
                    artworkKey={item.artworkKey}
                    imageUrl={item.imageUrl}
                    title={item.title}
                  />
                </button>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-medium text-[#1D1B18] leading-snug">
                        {item.title}
                      </h3>
                      <button
                        type="button"
                        onClick={() => removeFromBag(item.productId, item.variant)}
                        className="text-[#766E62] hover:text-[#8B2B19] p-1 cursor-pointer"
                        aria-label={`Remove ${item.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-[#766E62] mt-1">{item.variant}</p>
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    <div className="inline-flex items-center border border-[#D6CFC1] bg-[#F6F4EF]">
                      <button
                        type="button"
                        onClick={() =>
                          updateBagQty(item.productId, item.variant, item.quantity - 1)
                        }
                        className="w-8 h-8 inline-flex items-center justify-center text-[#1D1B18] hover:bg-[#EFECE5] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-xs font-medium tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateBagQty(item.productId, item.variant, item.quantity + 1)
                        }
                        disabled={item.quantity >= item.maxStock}
                        className="w-8 h-8 inline-flex items-center justify-center text-[#1D1B18] hover:bg-[#EFECE5] disabled:opacity-40 cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-sm font-medium text-[#1D1B18] tabular-nums">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary & Checkout */}
        {cart.length > 0 && (
          <div className="px-6 py-5 border-t border-[#D6CFC1] bg-[#EFECE5] space-y-4">
            {/* Promo code */}
            {promoCode ? (
              <div className="flex items-center justify-between text-xs text-[#3D5242] bg-[#E9EFEA] px-3 py-2">
                <span>Code {promoCode} applied (10% off)</span>
                <button
                  type="button"
                  onClick={removePromoCode}
                  className="underline hover:text-[#1D1B18] cursor-pointer"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handlePromo} className="flex gap-2">
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Promo code (e.g. QHS10)"
                  aria-label="Promo code"
                  className="flex-1 min-w-0 px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-xs text-[#1D1B18] placeholder:text-[#766E62] focus:outline-none focus:border-[#8B2B19]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 border border-[#1D1B18] text-xs font-medium text-[#1D1B18] hover:bg-[#1D1B18] hover:text-[#F6F4EF] transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </form>
            )}

            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#595248]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCurrency(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#3D5242]">
                  <span>Discount ({promoCode})</span>
                  <span className="tabular-nums">-{formatCurrency(discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#595248]">
                <span>Shipping</span>
                <span className="tabular-nums">
                  {shippingFee === 0 ? 'Complimentary' : formatCurrency(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#1D1B18] pt-2 border-t border-[#D6CFC1]">
                <span>Total</span>
                <span className="tabular-nums">{formatCurrency(total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setBagOpen(false);
                navigate('checkout');
              }}
              className="w-full py-3 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] transition-colors cursor-pointer"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
