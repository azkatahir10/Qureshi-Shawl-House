import { FormEvent, useMemo, useState } from 'react';
import { MessageCircle, Pencil, Plus, Search, Trash2, UploadCloud, X } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { ARTWORK_OPTIONS } from '@/src/data/catalog';
import { ProductArtwork } from '@/src/components/ProductArtwork';
import { formatOrderDate } from '@/src/lib/firebase';
import {
  BUSINESS_INFO,
  formatCurrency,
  Order,
  OrderStatus,
  Product,
  PRODUCT_CATEGORIES,
  ProductCategory,
  slugifyId,
} from '@/src/types/store';

function buildWhatsAppOrderUrl(order: Order, status: OrderStatus, tracking: string): string {
  let digits = order.customerPhone.replace(/\D/g, '');
  if (digits.startsWith('0') && digits.length === 11) {
    digits = `92${digits.slice(1)}`;
  } else if (digits.length === 10 && digits.startsWith('3')) {
    digits = `92${digits}`;
  }

  const lines = order.items
    .map((item) => `• ${item.title} (${item.variant}) × ${item.quantity} — ${formatCurrency(item.price * item.quantity)}`)
    .join('\n');

  const statusLine =
    status === 'confirmed'
      ? 'Your order has been confirmed and is being prepared for dispatch.'
      : status === 'shipped'
      ? `Your order has been dispatched.${tracking.trim() ? ` Tracking #: ${tracking.trim()}` : ''}`
      : status === 'delivered'
      ? 'Thank you for confirming delivery. We hope you enjoy your shawls!'
      : status === 'cancelled'
      ? 'Your order has been cancelled as requested. Please reach out if you would like to reorder.'
      : 'Thank you for your order! We are writing to confirm your details before dispatch.';

  const paymentLabel = order.paymentMethod === 'cod' ? 'Cash on Delivery (COD)' : 'Direct Bank Transfer';

  const message = [
    `Assalam-o-Alaikum ${order.customerName},`,
    '',
    `This is *${BUSINESS_INFO.name}* regarding your order *${order.orderNumber}*.`,
    statusLine,
    '',
    '*Items:*',
    lines,
    '',
    `*Total:* ${formatCurrency(order.total)} (${paymentLabel})`,
    `*Delivery Address:* ${order.shippingStreet}, ${order.shippingCity}, ${order.shippingCountry}`,
    '',
    `${BUSINESS_INFO.name} — ${BUSINESS_INFO.tagline}`,
    `${BUSINESS_INFO.address}`,
    `Tel: ${BUSINESS_INFO.landline} | Mobile: ${BUSINESS_INFO.mobilePrimary}`,
  ].join('\n');

  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

interface ProductFormState {
  id: string;
  sku: string;
  title: string;
  category: ProductCategory;
  material: string;
  price: string;
  compareAtPrice: string;
  stock: string;
  variantsText: string;
  description: string;
  careInstructions: string;
  dimensions: string;
  origin: string;
  artworkKey: string;
  imageUrl: string;
  featured: boolean;
  active: boolean;
  isNew: boolean;
}

const EMPTY_PRODUCT_FORM: ProductFormState = {
  id: '',
  sku: 'QSH-NEW-001',
  title: '',
  category: 'Kashmiri',
  material: '',
  price: '',
  compareAtPrice: '',
  stock: '10',
  variantsText: 'Standard Shawl Size',
  description: '',
  careInstructions: '',
  dimensions: '',
  origin: 'Qureshi Shawl House, Lahore',
  artworkKey: 'kashmiri-kani',
  imageUrl: '',
  featured: false,
  active: true,
  isNew: true,
};

export function AdminView() {
  const {
    isAdmin,
    user,
    signIn,
    products,
    catalogSyncedToDb,
    seedStarterCatalog,
    saveProduct,
    deleteProduct,
    allOrders,
    updateOrderAdmin,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<'orders' | 'catalog'>('orders');
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [draftStatus, setDraftStatus] = useState<OrderStatus>('pending');
  const [draftTracking, setDraftTracking] = useState('');
  const [draftNote, setDraftNote] = useState('');
  const [updatingOrder, setUpdatingOrder] = useState(false);

  const [seeding, setSeeding] = useState(false);
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  const metrics = useMemo(() => {
    const validOrders = allOrders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const openOrders = allOrders.filter(
      (o) => o.status === 'pending' || o.status === 'confirmed' || o.status === 'shipped'
    ).length;
    const lowStock = products.filter((p) => p.stock <= 5).length;
    return { revenue, openOrders, lowStock, totalProducts: products.length };
  }, [allOrders, products]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return allOrders.filter((o) => {
      if (orderStatusFilter !== 'all' && o.status !== orderStatusFilter) return false;
      if (q) {
        const hay = `${o.orderNumber} ${o.customerName} ${o.customerEmail} ${o.shippingCity}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [allOrders, orderSearch, orderStatusFilter]);

  if (!user) {
    return (
      <main className="max-w-[680px] mx-auto px-5 py-20 text-center space-y-5">
        <h1 className="font-display text-4xl text-[#1D1B18]">Store Manager Access</h1>
        <p className="text-sm text-[#595248]">
          Sign in with your authorized store administrator account to manage orders and catalog inventory.
        </p>
        <button
          type="button"
          onClick={() => void signIn()}
          className="px-7 py-3 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] cursor-pointer"
        >
          Sign in with Google
        </button>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="max-w-[680px] mx-auto px-5 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl text-[#1D1B18]">Restricted Area</h1>
        <p className="text-sm text-[#595248]">
          The account ({user.email}) does not have administrator privileges for this store.
        </p>
      </main>
    );
  }

  const openOrderEditor = (order: Order) => {
    setSelectedOrder(order);
    setDraftStatus(order.status);
    setDraftTracking(order.trackingNumber || '');
    setDraftNote(order.adminNote || '');
  };

  const handleSaveOrder = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdatingOrder(true);
    try {
      await updateOrderAdmin(selectedOrder.id, draftStatus, draftTracking, draftNote);
      setSelectedOrder(null);
    } finally {
      setUpdatingOrder(false);
    }
  };

  const openNewProduct = () => {
    setForm(EMPTY_PRODUCT_FORM);
    setProductModalOpen(true);
  };

  const openEditProduct = (product: Product) => {
    setForm({
      id: product.id,
      sku: product.sku,
      title: product.title,
      category: product.category,
      material: product.material,
      price: String(product.price),
      compareAtPrice: product.compareAtPrice ? String(product.compareAtPrice) : '',
      stock: String(product.stock),
      variantsText: product.variants.join('\n'),
      description: product.description,
      careInstructions: product.careInstructions || '',
      dimensions: product.dimensions || '',
      origin: product.origin || '',
      artworkKey: product.artworkKey,
      imageUrl: product.imageUrl || '',
      featured: product.featured,
      active: product.active,
      isNew: false,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    const variants = form.variantsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (!form.title.trim() || Number(form.price) <= 0 || variants.length === 0) {
      showToast('Please provide a title, positive price, and at least one option.', 'error');
      return;
    }
    setSavingProduct(true);
    try {
      await saveProduct({
        id: form.id || slugifyId(form.title),
        sku: form.sku,
        title: form.title,
        category: form.category,
        material: form.material || 'Natural woven material',
        price: Number(form.price),
        compareAtPrice: form.compareAtPrice ? Number(form.compareAtPrice) : undefined,
        stock: Number(form.stock),
        variants,
        description: form.description || 'Crafted in small measured quantities for QHS.',
        careInstructions: form.careInstructions || undefined,
        dimensions: form.dimensions || undefined,
        origin: form.origin || undefined,
        artworkKey: form.artworkKey,
        imageUrl: form.imageUrl || undefined,
        featured: form.featured,
        active: form.active,
        isNew: form.isNew,
      });
      setProductModalOpen(false);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedStarterCatalog();
    } finally {
      setSeeding(false);
    }
  };

  return (
    <main className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-[#D6CFC1] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8B2B19] mb-2">
            Store Management
          </p>
          <h1 className="font-display text-4xl font-medium text-[#1D1B18]">
            Admin Console
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
              tab === 'orders'
                ? 'bg-[#1D1B18] text-[#F6F4EF]'
                : 'bg-[#EFECE5] text-[#595248] hover:text-[#1D1B18]'
            }`}
          >
            Orders ({allOrders.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('catalog')}
            className={`px-4 py-2 text-xs font-medium transition-colors cursor-pointer ${
              tab === 'catalog'
                ? 'bg-[#1D1B18] text-[#F6F4EF]'
                : 'bg-[#EFECE5] text-[#595248] hover:text-[#1D1B18]'
            }`}
          >
            Catalog &amp; Inventory ({products.length})
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-[#EFECE5] border border-[#D6CFC1] p-5">
          <p className="text-xs text-[#766E62] mb-1">Confirmed Revenue</p>
          <p className="font-display text-3xl text-[#1D1B18] tabular-nums">
            {formatCurrency(metrics.revenue)}
          </p>
        </div>
        <div className="bg-[#EFECE5] border border-[#D6CFC1] p-5">
          <p className="text-xs text-[#766E62] mb-1">Open Orders</p>
          <p className="font-display text-3xl text-[#1D1B18] tabular-nums">
            {metrics.openOrders}
          </p>
        </div>
        <div className="bg-[#EFECE5] border border-[#D6CFC1] p-5">
          <p className="text-xs text-[#766E62] mb-1">Low Stock Alerts</p>
          <p className="font-display text-3xl text-[#8B2B19] tabular-nums">
            {metrics.lowStock}
          </p>
        </div>
        <div className="bg-[#EFECE5] border border-[#D6CFC1] p-5">
          <p className="text-xs text-[#766E62] mb-1">Catalog Pieces</p>
          <p className="font-display text-3xl text-[#1D1B18] tabular-nums">
            {metrics.totalProducts}
          </p>
        </div>
      </div>

      {/* Seed notice if catalog hasn't been synced to Firestore yet */}
      {!catalogSyncedToDb && (
        <div className="bg-[#F3E8E5] border border-[#8B2B19]/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-[#1D1B18]">
              Publish shawl catalog to live database
            </h2>
            <p className="text-xs text-[#595248] mt-1">
              Storefront is displaying the built-in 9-piece Qureshi Shawl House collection. Publish it once to Firestore so you can edit PKR prices, stock counts, photos, and enable client reviews.
            </p>
          </div>
          <button
            type="button"
            disabled={seeding}
            onClick={() => void handleSeed()}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#8B2B19] text-[#F6F4EF] text-xs font-medium hover:bg-[#6E2113] whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
          >
            <UploadCloud className="w-4 h-4" />
            <span>{seeding ? 'Publishing...' : 'Publish Shawl Catalog'}</span>
          </button>
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-[#766E62] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search order #, client, or city..."
                className="w-full pl-10 pr-4 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
              />
            </div>

            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value as OrderStatus | 'all')}
              className="px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-xs font-medium text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
            >
              <option value="all">All statuses</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="overflow-x-auto border border-[#D6CFC1] bg-[#F6F4EF]">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-[#EFECE5] text-xs uppercase tracking-wider text-[#595248] border-b border-[#D6CFC1]">
                <tr>
                  <th className="py-3.5 px-4 font-medium">Order</th>
                  <th className="py-3.5 px-4 font-medium">Date</th>
                  <th className="py-3.5 px-4 font-medium">Client</th>
                  <th className="py-3.5 px-4 font-medium">Payment</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-4 font-medium text-right">Total</th>
                  <th className="py-3.5 px-4 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E1D7]">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-sm text-[#766E62]">
                      No orders found yet.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#EFECE5]/50">
                      <td className="py-3.5 px-4 font-medium text-[#1D1B18] tabular-nums whitespace-nowrap">
                        {order.orderNumber}
                      </td>
                      <td className="py-3.5 px-4 text-[#595248] whitespace-nowrap">
                        {formatOrderDate(order.createdAt)}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="text-[#1D1B18] font-medium block">{order.customerName}</span>
                        <span className="text-xs text-[#766E62]">{order.shippingCity}, {order.shippingCountry}</span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#595248] whitespace-nowrap">
                        {order.paymentMethod === 'cod' ? 'COD' : 'Bank Transfer'}
                      </td>
                      <td className="py-3.5 px-4 text-xs font-medium capitalize text-[#1D1B18] whitespace-nowrap">
                        {order.status}
                      </td>
                      <td className="py-3.5 px-4 text-right font-medium text-[#1D1B18] tabular-nums whitespace-nowrap">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openOrderEditor(order)}
                          className="text-xs font-medium text-[#8B2B19] hover:underline cursor-pointer"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Catalog Tab */}
      {tab === 'catalog' && (
        <section className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs text-[#766E62]">
              {catalogSyncedToDb
                ? 'Live database catalog — changes appear immediately to clients.'
                : 'Showing starter catalog until published above.'}
            </p>
            <button
              type="button"
              onClick={openNewProduct}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#8B2B19] text-[#F6F4EF] text-xs font-medium hover:bg-[#6E2113] cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>

          <div className="overflow-x-auto border border-[#D6CFC1] bg-[#F6F4EF]">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="bg-[#EFECE5] text-xs uppercase tracking-wider text-[#595248] border-b border-[#D6CFC1]">
                <tr>
                  <th className="py-3.5 px-4 font-medium">Product</th>
                  <th className="py-3.5 px-4 font-medium">SKU</th>
                  <th className="py-3.5 px-4 font-medium">Category</th>
                  <th className="py-3.5 px-4 font-medium text-right">Price</th>
                  <th className="py-3.5 px-4 font-medium text-right">Stock</th>
                  <th className="py-3.5 px-4 font-medium">Visibility</th>
                  <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E1D7]">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-[#EFECE5]/50">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-12 shrink-0 bg-[#ECE8E0] overflow-hidden">
                          <ProductArtwork
                            artworkKey={product.artworkKey}
                            imageUrl={product.imageUrl}
                            title={product.title}
                          />
                        </div>
                        <span className="font-medium text-[#1D1B18]">{product.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#766E62] tabular-nums whitespace-nowrap">
                      {product.sku}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#595248] whitespace-nowrap">
                      {product.category}
                    </td>
                    <td className="py-3 px-4 text-right font-medium text-[#1D1B18] tabular-nums whitespace-nowrap">
                      {formatCurrency(product.price)}
                    </td>
                    <td
                      className={`py-3 px-4 text-right tabular-nums whitespace-nowrap ${
                        product.stock <= 5 ? 'text-[#8B2B19] font-medium' : 'text-[#595248]'
                      }`}
                    >
                      {product.stock}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#595248] whitespace-nowrap">
                      {product.active ? 'Active' : 'Hidden'}
                      {product.featured ? ' · Featured' : ''}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditProduct(product)}
                          className="p-1.5 text-[#595248] hover:text-[#1D1B18] cursor-pointer"
                          aria-label={`Edit ${product.title}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        {product.isFromFirestore && (
                          <button
                            type="button"
                            onClick={() => void deleteProduct(product.id)}
                            className="p-1.5 text-[#766E62] hover:text-[#8B2B19] cursor-pointer"
                            aria-label={`Delete ${product.title}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Order Fulfillment Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
          <button
            type="button"
            onClick={() => setSelectedOrder(null)}
            className="absolute inset-0 bg-[#1D1B18]/40 cursor-pointer"
            aria-label="Close order panel"
          />
          <div className="relative z-10 w-full max-w-lg bg-[#F6F4EF] border-l border-[#D6CFC1] h-full overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#D6CFC1]">
              <div>
                <p className="text-xs text-[#766E62]">Order Fulfillment</p>
                <h2 className="font-display text-2xl font-medium text-[#1D1B18] tabular-nums">
                  {selectedOrder.orderNumber}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="p-1 text-[#595248] hover:text-[#1D1B18] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-sm space-y-1 text-[#595248]">
              <p className="font-medium text-[#1D1B18]">{selectedOrder.customerName}</p>
              <p>{selectedOrder.customerEmail} · {selectedOrder.customerPhone}</p>
              <p>{selectedOrder.shippingStreet}</p>
              <p>
                {selectedOrder.shippingCity}
                {selectedOrder.shippingState ? `, ${selectedOrder.shippingState}` : ''}{' '}
                {selectedOrder.shippingPostalCode}, {selectedOrder.shippingCountry}
              </p>
              {selectedOrder.deliveryNotes && (
                <p className="text-xs italic pt-2">Note: {selectedOrder.deliveryNotes}</p>
              )}
              {selectedOrder.paymentReference && (
                <p className="text-xs pt-1 tabular-nums">
                  Payment ref: <strong className="text-[#1D1B18]">{selectedOrder.paymentReference}</strong>
                </p>
              )}
            </div>

            <div className="border-t border-b border-[#D6CFC1] py-4 divide-y divide-[#E6E1D7]">
              {selectedOrder.items.map((item, i) => (
                <div key={i} className="py-2 flex justify-between text-sm">
                  <div>
                    <p className="font-medium text-[#1D1B18]">{item.title}</p>
                    <p className="text-xs text-[#766E62]">{item.variant} · Qty {item.quantity}</p>
                  </div>
                  <span className="tabular-nums">{formatCurrency(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="pt-3 flex justify-between font-semibold text-[#1D1B18]">
                <span>Total</span>
                <span className="tabular-nums">{formatCurrency(selectedOrder.total)}</span>
              </div>
            </div>

            <form onSubmit={handleSaveOrder} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#1D1B18] mb-1.5">
                  Fulfillment Status
                </label>
                <select
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value as OrderStatus)}
                  className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18]"
                >
                  <option value="pending">Pending Review</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1D1B18] mb-1.5">
                  Tracking Number
                </label>
                <input
                  type="text"
                  value={draftTracking}
                  onChange={(e) => setDraftTracking(e.target.value)}
                  maxLength={80}
                  placeholder="Courier tracking reference"
                  className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#1D1B18] mb-1.5">
                  Internal Note
                </label>
                <textarea
                  rows={2}
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  maxLength={400}
                  className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18]"
                />
              </div>
              <button
                type="submit"
                disabled={updatingOrder}
                className="w-full py-3 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] cursor-pointer disabled:opacity-60"
              >
                {updatingOrder ? 'Saving...' : 'Update Order'}
              </button>

              <a
                href={buildWhatsAppOrderUrl(selectedOrder, draftStatus, draftTracking)}
                target="_blank"
                rel="noreferrer"
                className="w-full py-3 border border-[#3D5242] bg-[#E9EFEA] text-[#28382C] text-sm font-medium hover:bg-[#3D5242] hover:text-[#F6F4EF] transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send WhatsApp Confirmation</span>
              </a>
            </form>
          </div>
        </div>
      )}

      {/* Create / Edit Product Modal */}
      {productModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button
            type="button"
            onClick={() => setProductModalOpen(false)}
            className="absolute inset-0 bg-[#1D1B18]/40 cursor-pointer"
            aria-label="Close product editor"
          />
          <form
            onSubmit={handleSaveProduct}
            className="relative z-10 w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#F6F4EF] border border-[#D6CFC1] p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-center justify-between pb-4 border-b border-[#D6CFC1]">
              <h2 className="font-display text-2xl font-medium text-[#1D1B18]">
                {form.isNew ? 'Add New Product' : 'Edit Product'}
              </h2>
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="p-1 text-[#595248] hover:text-[#1D1B18] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#595248] mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  maxLength={120}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#595248] mb-1">SKU *</label>
                <input
                  type="text"
                  required
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  maxLength={40}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#595248] mb-1">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-sm"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#595248] mb-1">Price (PKR) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-[#595248] mb-1">Stock quantity *</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-[#595248] mb-1">Compare-at price</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.compareAtPrice}
                  onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-[#595248] mb-1">Material *</label>
                <input
                  type="text"
                  required
                  value={form.material}
                  onChange={(e) => setForm({ ...form, material: e.target.value })}
                  maxLength={100}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#595248] mb-1">Editorial Artwork Plate</label>
                <select
                  value={form.artworkKey}
                  onChange={(e) => setForm({ ...form, artworkKey: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-sm"
                >
                  {ARTWORK_OPTIONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>{opt.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-[#595248] mb-1">Custom Image URL (optional)</label>
                <input
                  type="url"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  maxLength={500}
                  placeholder="https://..."
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#595248] mb-1">
                  Options / Variants (one per line) *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.variantsText}
                  onChange={(e) => setForm({ ...form, variantsText: e.target.value })}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs text-[#595248] mb-1">Description *</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  maxLength={1200}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#595248] mb-1">Dimensions</label>
                <input
                  type="text"
                  value={form.dimensions}
                  onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                  maxLength={120}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-[#595248] mb-1">Origin / Batch</label>
                <input
                  type="text"
                  value={form.origin}
                  onChange={(e) => setForm({ ...form, origin: e.target.value })}
                  maxLength={80}
                  className="w-full px-3 py-2 bg-[#F6F4EF] border border-[#D6CFC1] text-sm"
                />
              </div>
              <div className="sm:col-span-2 flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs text-[#1D1B18] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="accent-[#8B2B19]"
                  />
                  <span>Featured on homepage</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs text-[#1D1B18] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.active}
                    onChange={(e) => setForm({ ...form, active: e.target.checked })}
                    className="accent-[#8B2B19]"
                  />
                  <span>Visible in storefront</span>
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-[#D6CFC1] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="px-5 py-2.5 border border-[#D6CFC1] text-sm text-[#595248] hover:text-[#1D1B18] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="px-6 py-2.5 bg-[#8B2B19] text-[#F6F4EF] text-sm font-medium hover:bg-[#6E2113] cursor-pointer disabled:opacity-60"
              >
                {savingProduct ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
