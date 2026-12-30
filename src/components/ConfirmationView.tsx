import { CheckCircle2, Printer } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatOrderDate } from '@/src/lib/firebase';
import { formatCurrency } from '@/src/types/store';

export function ConfirmationView() {
  const { latestOrder, navigate } = useStore();

  if (!latestOrder) {
    return (
      <main className="max-w-[700px] mx-auto px-5 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl text-[#1D1B18]">No recent order found</h1>
        <button
          type="button"
          onClick={() => navigate('orders')}
          className="px-6 py-2.5 bg-[#1D1B18] text-[#F6F4EF] text-sm font-medium hover:bg-[#8B2B19] cursor-pointer"
        >
          View order history
        </button>
      </main>
    );
  }

  return (
    <main className="max-w-[780px] mx-auto px-5 sm:px-8 py-14 sm:py-20">
      <div className="bg-[#EFECE5] border border-[#D6CFC1] p-8 sm:p-12 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-8 border-b border-[#D6CFC1]">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[#3D5242] mb-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Order confirmed — preparing review</span>
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-medium text-[#1D1B18]">
              Thank you, {latestOrder.customerName.split(' ')[0]}.
            </h1>
            <p className="text-sm text-[#595248] tabular-nums">
              Order <strong className="text-[#1D1B18]">{latestOrder.orderNumber}</strong> · Placed {formatOrderDate(latestOrder.createdAt)}
            </p>
            <p className="text-xs text-[#766E62]">
              Qureshi Shawl House · 24/A, Akbar Block, Azam Cloth Market, Lahore · Tel: 042-37650610
            </p>
          </div>
          <img
            src="/assets/aistudio/logo_a598f542.jpeg"
            alt="QHS crest"
            className="w-16 h-auto crest-blend"
          />
        </div>

        {/* Shipping & payment details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 text-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#766E62] mb-2">
              Shipping To
            </p>
            <p className="font-medium text-[#1D1B18]">{latestOrder.customerName}</p>
            <p className="text-[#595248]">{latestOrder.shippingStreet}</p>
            <p className="text-[#595248]">
              {latestOrder.shippingCity}
              {latestOrder.shippingState ? `, ${latestOrder.shippingState}` : ''}{' '}
              {latestOrder.shippingPostalCode}
            </p>
            <p className="text-[#595248]">{latestOrder.shippingCountry}</p>
            <p className="text-[#766E62] mt-1">{latestOrder.customerPhone}</p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#766E62] mb-2">
              Payment Method
            </p>
            <p className="font-medium text-[#1D1B18]">
              {latestOrder.paymentMethod === 'cod'
                ? 'Cash on Delivery'
                : 'Direct Bank Transfer'}
            </p>
            {latestOrder.paymentReference && (
              <p className="text-[#595248] mt-1 tabular-nums">
                Reference: {latestOrder.paymentReference}
              </p>
            )}
            <p className="text-xs text-[#766E62] mt-2 leading-relaxed">
              {latestOrder.paymentMethod === 'cod'
                ? 'Please have exact cash ready upon delivery.'
                : 'Our studio will verify transfer details and email your dispatch notice.'}
            </p>
          </div>
        </div>

        {/* Items */}
        <div className="border-t border-[#D6CFC1] pt-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#766E62] mb-4">
            Order Receipt
          </p>
          <div className="divide-y divide-[#D6CFC1]">
            {latestOrder.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="py-3 flex justify-between gap-4 text-sm">
                <div>
                  <p className="font-medium text-[#1D1B18]">{item.title}</p>
                  <p className="text-xs text-[#766E62]">
                    {item.variant} · Qty {item.quantity}
                  </p>
                </div>
                <span className="font-medium text-[#1D1B18] tabular-nums shrink-0">
                  {formatCurrency(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-[#D6CFC1] space-y-1.5 text-sm">
            <div className="flex justify-between text-[#595248]">
              <span>Subtotal</span>
              <span className="tabular-nums">{formatCurrency(latestOrder.subtotal)}</span>
            </div>
            {latestOrder.discount > 0 && (
              <div className="flex justify-between text-[#3D5242]">
                <span>Discount ({latestOrder.promoCode || 'PROMO'})</span>
                <span className="tabular-nums">-{formatCurrency(latestOrder.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#595248]">
              <span>Shipping</span>
              <span className="tabular-nums">
                {latestOrder.shippingFee === 0
                  ? 'Complimentary'
                  : formatCurrency(latestOrder.shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#1D1B18] pt-2 border-t border-[#D6CFC1]">
              <span>Total</span>
              <span className="tabular-nums">{formatCurrency(latestOrder.total)}</span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="no-print flex flex-wrap items-center gap-3 pt-4">
          <button
            type="button"
            onClick={() => navigate('orders')}
            className="px-6 py-2.5 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] transition-colors cursor-pointer"
          >
            Track in Orders
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#1D1B18] text-[#1D1B18] text-sm font-medium hover:bg-[#1D1B18] hover:text-[#F6F4EF] transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print receipt</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('shop', { category: 'All' })}
            className="text-sm text-[#595248] hover:text-[#1D1B18] ml-auto cursor-pointer"
          >
            Return to shop
          </button>
        </div>
      </div>
    </main>
  );
}
