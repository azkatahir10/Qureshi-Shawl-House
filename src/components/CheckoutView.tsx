import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Lock } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { ProductArtwork } from '@/src/components/ProductArtwork';
import { formatCurrency, PaymentMethod } from '@/src/types/store';

export function CheckoutView() {
  const {
    cart,
    subtotal,
    discount,
    shippingFee,
    total,
    promoCode,
    user,
    profile,
    signIn,
    placeOrder,
    navigate,
    showToast,
  } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [shippingStreet, setShippingStreet] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingState, setShippingState] = useState('');
  const [shippingPostalCode, setShippingPostalCode] = useState('');
  const [shippingCountry, setShippingCountry] = useState('Pakistan');
  const [deliveryNotes, setDeliveryNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [paymentReference, setPaymentReference] = useState('');
  const [saveAddress, setSaveAddress] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Prefill from saved profile or auth user
  useEffect(() => {
    if (profile) {
      setCustomerName((prev) => prev || profile.displayName || user?.displayName || '');
      setCustomerEmail((prev) => prev || profile.email || user?.email || '');
      setCustomerPhone((prev) => prev || profile.phone || '');
      setShippingStreet((prev) => prev || profile.streetAddress || '');
      setShippingCity((prev) => prev || profile.city || '');
      setShippingState((prev) => prev || profile.state || '');
      setShippingPostalCode((prev) => prev || profile.postalCode || '');
      setShippingCountry((prev) => prev || profile.country || '');
    } else if (user) {
      setCustomerName((prev) => prev || user.displayName || '');
      setCustomerEmail((prev) => prev || user.email || '');
    }
  }, [profile, user]);

  if (cart.length === 0) {
    return (
      <main className="max-w-[760px] mx-auto px-5 sm:px-8 py-20 text-center space-y-5">
        <h1 className="font-display text-4xl text-[#1D1B18]">Your bag is empty</h1>
        <p className="text-sm text-[#766E62]">
          Add pieces from our collection before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={() => navigate('shop', { category: 'All' })}
          className="px-7 py-3 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] transition-colors cursor-pointer"
        >
          Browse collection
        </button>
      </main>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      const ok = await signIn();
      if (!ok) return;
    }

    if (
      customerName.trim().length < 2 ||
      customerPhone.trim().length < 5 ||
      shippingStreet.trim().length < 3 ||
      shippingCity.trim().length < 2 ||
      shippingPostalCode.trim().length < 2 ||
      shippingCountry.trim().length < 2
    ) {
      showToast('Please complete all required delivery details.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await placeOrder({
        customerName,
        customerEmail: customerEmail || user?.email || '',
        customerPhone,
        shippingStreet,
        shippingCity,
        shippingState,
        shippingPostalCode,
        shippingCountry,
        deliveryNotes,
        paymentMethod,
        paymentReference,
        saveAddress,
      });
    } catch {
      showToast('Unable to submit your order. Please verify your details and try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
      <button
        type="button"
        onClick={() => navigate('shop', { category: 'All' })}
        className="inline-flex items-center gap-1.5 text-xs text-[#766E62] hover:text-[#1D1B18] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Continue shopping</span>
      </button>

      <h1 className="font-display text-4xl font-medium text-[#1D1B18] mb-10">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Form Column */}
        <div className="lg:col-span-7 space-y-8">
          {/* Client Sign-in gate notice for guests */}
          {!user && (
            <div className="bg-[#EFECE5] border border-[#D6CFC1] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-[#1D1B18] mb-1">
                  Sign in to place &amp; track your order
                </h2>
                <p className="text-xs text-[#595248]">
                  Your shopping bag is preserved. Sign in with Google so your order receipt and tracking stay private to your account.
                </p>
              </div>
              <button
                type="button"
                onClick={() => void signIn()}
                className="px-5 py-2.5 bg-[#1D1B18] text-[#F6F4EF] text-xs font-medium hover:bg-[#8B2B19] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign in with Google
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Contact */}
            <fieldset className="space-y-4">
              <legend className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1D1B18] pb-2 border-b border-[#D6CFC1] w-full">
                1. Client Contact
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#595248] mb-1.5">Full name *</label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    maxLength={120}
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#595248] mb-1.5">Email address *</label>
                  <input
                    type="email"
                    required
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    maxLength={160}
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#595248] mb-1.5">Phone number *</label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="0300-1234567"
                    maxLength={40}
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] placeholder:text-[#766E62] focus:outline-none focus:border-[#8B2B19]"
                  />
                </div>
              </div>
            </fieldset>

            {/* Shipping address */}
            <fieldset className="space-y-4">
              <legend className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1D1B18] pb-2 border-b border-[#D6CFC1] w-full">
                2. Shipping Address
              </legend>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#595248] mb-1.5">Street address *</label>
                  <input
                    type="text"
                    required
                    value={shippingStreet}
                    onChange={(e) => setShippingStreet(e.target.value)}
                    placeholder="House / street / apartment"
                    maxLength={200}
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] placeholder:text-[#766E62] focus:outline-none focus:border-[#8B2B19]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#595248] mb-1.5">City *</label>
                  <input
                    type="text"
                    required
                    value={shippingCity}
                    onChange={(e) => setShippingCity(e.target.value)}
                    maxLength={100}
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#595248] mb-1.5">State / Province</label>
                  <input
                    type="text"
                    value={shippingState}
                    onChange={(e) => setShippingState(e.target.value)}
                    maxLength={100}
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#595248] mb-1.5">Postal code *</label>
                  <input
                    type="text"
                    required
                    value={shippingPostalCode}
                    onChange={(e) => setShippingPostalCode(e.target.value)}
                    maxLength={30}
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#595248] mb-1.5">Country *</label>
                  <input
                    type="text"
                    required
                    value={shippingCountry}
                    onChange={(e) => setShippingCountry(e.target.value)}
                    maxLength={80}
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#595248] mb-1.5">
                    Delivery notes (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    placeholder="Gate code, preferred delivery hours, or gift message..."
                    maxLength={400}
                    className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] placeholder:text-[#766E62] focus:outline-none focus:border-[#8B2B19]"
                  />
                </div>
                <label className="sm:col-span-2 inline-flex items-center gap-2 text-xs text-[#595248] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={saveAddress}
                    onChange={(e) => setSaveAddress(e.target.checked)}
                    className="accent-[#8B2B19]"
                  />
                  <span>Save this address to my private client profile for future orders</span>
                </label>
              </div>
            </fieldset>

            {/* Payment */}
            <fieldset className="space-y-4">
              <legend className="text-xs font-semibold tracking-[0.14em] uppercase text-[#1D1B18] pb-2 border-b border-[#D6CFC1] w-full">
                3. Payment Method
              </legend>
              <div className="grid grid-cols-1 gap-3 pt-2">
                <label
                  className={`border p-4 cursor-pointer transition-colors ${
                    paymentMethod === 'cod'
                      ? 'border-[#8B2B19] bg-[#F3E8E5]/50'
                      : 'border-[#D6CFC1] bg-[#F6F4EF]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                      className="mt-1 accent-[#8B2B19]"
                    />
                    <div>
                      <p className="text-sm font-medium text-[#1D1B18]">
                        Cash on Delivery (COD)
                      </p>
                      <p className="text-xs text-[#595248] mt-1 tabular-nums">
                        Pay {formatCurrency(total)} in cash when your parcel arrives. Our concierge confirms every order by phone or email prior to dispatch.
                      </p>
                    </div>
                  </div>
                </label>

                <label
                  className={`border p-4 cursor-pointer transition-colors ${
                    paymentMethod === 'bank_transfer'
                      ? 'border-[#8B2B19] bg-[#F3E8E5]/50'
                      : 'border-[#D6CFC1] bg-[#F6F4EF]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="bank_transfer"
                      checked={paymentMethod === 'bank_transfer'}
                      onChange={() => setPaymentMethod('bank_transfer')}
                      className="mt-1 accent-[#8B2B19]"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-[#1D1B18]">
                        Direct Bank Transfer
                      </p>
                      <p className="text-xs text-[#595248] mt-1">
                        Account Name: Qureshi Shawl House · Call or WhatsApp 0300-4272050 to confirm bank/IBAN transfer details. You may enter your reference below.
                      </p>
                      {paymentMethod === 'bank_transfer' && (
                        <input
                          type="text"
                          value={paymentReference}
                          onChange={(e) => setPaymentReference(e.target.value)}
                          placeholder="Optional transfer / receipt reference"
                          maxLength={80}
                          className="mt-3 w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-xs text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
                        />
                      )}
                    </div>
                  </div>
                </label>
              </div>
            </fieldset>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 tabular-nums"
            >
              <Lock className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Submitting Order...'
                  : user
                  ? `Place Order — ${formatCurrency(total)}`
                  : 'Sign In & Place Order'}
              </span>
            </button>
          </form>
        </div>

        {/* Order Summary Column */}
        <aside className="lg:col-span-5 bg-[#EFECE5] border border-[#D6CFC1] p-6 sm:p-8 lg:sticky lg:top-24 space-y-6">
          <h2 className="font-display text-2xl font-medium text-[#1D1B18]">
            Order Summary
          </h2>

          <div className="divide-y divide-[#D6CFC1]">
            {cart.map((item) => (
              <div key={`${item.productId}-${item.variant}`} className="py-4 flex gap-3.5">
                <div className="w-16 h-20 shrink-0 bg-[#ECE8E0] overflow-hidden">
                  <ProductArtwork
                    artworkKey={item.artworkKey}
                    imageUrl={item.imageUrl}
                    title={item.title}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#1D1B18] leading-snug">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#766E62] mt-0.5">{item.variant}</p>
                  <p className="text-xs text-[#766E62] mt-1 tabular-nums">
                    Qty {item.quantity}
                  </p>
                </div>
                <span className="text-sm font-medium text-[#1D1B18] tabular-nums shrink-0">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-[#D6CFC1] pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#595248]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatCurrency(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-[#3D5242]">
                <span>Promo ({promoCode})</span>
                <span className="tabular-nums">-{formatCurrency(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#595248]">
              <span>Shipping</span>
              <span className="tabular-nums">
                {shippingFee === 0 ? 'Complimentary' : formatCurrency(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#1D1B18] pt-3 border-t border-[#D6CFC1]">
              <span>Total</span>
              <span className="tabular-nums">{formatCurrency(total)}</span>
            </div>
          </div>

          <div className="pt-2 flex items-start gap-2 text-xs text-[#595248]">
            <CheckCircle2 className="w-4 h-4 text-[#3D5242] shrink-0 mt-0.5" />
            <span>
              Your order is stored securely under your private account and remains cancellable while pending confirmation.
            </span>
          </div>
        </aside>
      </div>
    </main>
  );
}
