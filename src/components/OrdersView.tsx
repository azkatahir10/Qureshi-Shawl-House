import { useState } from 'react';
import { Printer } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { formatOrderDate } from '@/src/lib/firebase';
import { formatCurrency, OrderStatus } from '@/src/types/store';

const STATUS_STEPS: OrderStatus[] = ['pending', 'confirmed', 'shipped', 'delivered'];

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Pending Review',
  confirmed: 'Confirmed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

export function OrdersView() {
  const { user, signIn, myOrders, cancelOrder, navigate } = useStore();
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  if (!user) {
    return (
      <main className="max-w-[700px] mx-auto px-5 sm:px-8 py-20 text-center space-y-5">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#766E62]">
          Client Orders
        </p>
        <h1 className="font-display text-4xl font-medium text-[#1D1B18]">
          Track your orders
        </h1>
        <p className="text-sm text-[#595248] max-w-md mx-auto leading-relaxed">
          Sign in with your Google account to view past purchases, tracking numbers, printable receipts, and live fulfillment updates.
        </p>
        <button
          type="button"
          onClick={() => void signIn()}
          className="px-7 py-3 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] transition-colors cursor-pointer"
        >
          Sign in with Google
        </button>
      </main>
    );
  }

  const handleCancel = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      await cancelOrder(orderId);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <main className="max-w-[1000px] mx-auto px-5 sm:px-8 py-12 sm:py-16">
      <div className="mb-10 pb-6 border-b border-[#D6CFC1] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#766E62] mb-2">
            Client Orders
          </p>
          <h1 className="font-display text-4xl font-medium text-[#1D1B18]">
            Order History
          </h1>
        </div>
        <p className="text-sm text-[#766E62] tabular-nums">
          {myOrders.length} {myOrders.length === 1 ? 'order' : 'orders'}
        </p>
      </div>

      {myOrders.length === 0 ? (
        <div className="py-16 text-center bg-[#EFECE5] border border-[#D6CFC1] space-y-4">
          <p className="font-display text-2xl text-[#1D1B18]">No orders placed yet</p>
          <p className="text-sm text-[#766E62]">
            When you complete checkout, your receipts and live shipment status appear here.
          </p>
          <button
            type="button"
            onClick={() => navigate('shop', { category: 'All' })}
            className="px-6 py-2.5 bg-[#1D1B18] text-[#F6F4EF] text-sm font-medium hover:bg-[#8B2B19] transition-colors cursor-pointer"
          >
            Explore catalog
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          {myOrders.map((order) => {
            const currentIdx = STATUS_STEPS.indexOf(order.status);
            const isCancelled = order.status === 'cancelled';

            return (
              <article key={order.id} className="bg-[#EFECE5] border border-[#D6CFC1] p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#D6CFC1]">
                  <div>
                    <p className="font-display text-2xl font-medium text-[#1D1B18] tabular-nums">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-[#766E62] mt-1">
                      Placed {formatOrderDate(order.createdAt)} ·{' '}
                      {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Bank Transfer'}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`text-xs font-semibold ${
                        isCancelled
                          ? 'text-[#8B2B19]'
                          : order.status === 'delivered'
                          ? 'text-[#3D5242]'
                          : 'text-[#8F5A1B]'
                      }`}
                    >
                      {STATUS_LABELS[order.status]}
                    </span>
                    <span className="text-base font-semibold text-[#1D1B18] tabular-nums">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </div>

                {/* Progress timeline */}
                {!isCancelled && (
                  <div className="grid grid-cols-4 gap-2 pt-1">
                    {STATUS_STEPS.map((step, idx) => {
                      const reached = idx <= currentIdx;
                      return (
                        <div key={step} className="space-y-2">
                          <div
                            className={`h-1 w-full ${
                              reached ? 'bg-[#8B2B19]' : 'bg-[#D6CFC1]'
                            }`}
                          />
                          <p
                            className={`text-xs ${
                              reached ? 'text-[#1D1B18] font-medium' : 'text-[#766E62]'
                            }`}
                          >
                            {STATUS_LABELS[step]}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {order.trackingNumber && (
                  <p className="text-xs text-[#595248] bg-[#F6F4EF] border border-[#D6CFC1] px-4 py-2.5 tabular-nums">
                    Tracking number: <strong className="text-[#1D1B18]">{order.trackingNumber}</strong>
                  </p>
                )}

                {/* Items */}
                <div className="divide-y divide-[#D6CFC1]/80">
                  {order.items.map((item, i) => (
                    <div key={`${item.productId}-${i}`} className="py-2.5 flex justify-between gap-4 text-sm">
                      <div>
                        <span className="font-medium text-[#1D1B18]">{item.title}</span>
                        <span className="text-xs text-[#766E62] block">
                          {item.variant} · Qty {item.quantity}
                        </span>
                      </div>
                      <span className="tabular-nums text-[#1D1B18] shrink-0">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Actions */}
                <div className="no-print pt-3 border-t border-[#D6CFC1] flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs text-[#766E62]">
                    Shipping to {order.shippingCity}, {order.shippingCountry}
                  </p>
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D1B18] hover:text-[#8B2B19] cursor-pointer"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>
                    {order.status === 'pending' && (
                      <button
                        type="button"
                        disabled={cancellingId === order.id}
                        onClick={() => void handleCancel(order.id)}
                        className="text-xs font-medium text-[#8B2B19] hover:underline cursor-pointer disabled:opacity-50"
                      >
                        {cancellingId === order.id ? 'Cancelling...' : 'Cancel order'}
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
