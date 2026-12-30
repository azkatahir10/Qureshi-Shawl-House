export const PRODUCT_CATEGORIES = [
  'Kashmiri',
  'Pashmina',
  'Jamawar',
  'Plain Shawls',
  'Specialty Shawls',
] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export type PaymentMethod = 'cod' | 'bank_transfer';

export type ViewName =
  | 'home'
  | 'shop'
  | 'product'
  | 'craft'
  | 'checkout'
  | 'orders'
  | 'account'
  | 'admin'
  | 'confirmation';

// Verified details directly from Qureshi Shawl House business card
export const BUSINESS_INFO = {
  name: 'Qureshi Shawl House',
  shortName: 'QHS',
  tagline: 'The Name of Trust',
  specialtyLine: 'Deals in Kashmiri, Pashmina, Jamawar, Plain & all kinds of Shawls',
  proprietor: 'Mubashar Hafeez Qureshi',
  mobilePrimary: '0300-4272050',
  mobileSecondary: '0320-5501063',
  whatsappLink: 'https://wa.me/923004272050',
  landline: '042-37650610',
  email: 'mubashar050@yahoo.com',
  address: '24/A, Akbar Block, Azam Cloth Market, Lahore.',
  city: 'Lahore',
  country: 'Pakistan',
} as const;

// Synced verbatim with firebase-blueprint.json constraints
export const SCHEMA_LIMITS = {
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  SKU_PATTERN: /^[a-zA-Z0-9_-]+$/,
  ARTWORK_KEY_PATTERN: /^[a-z0-9-]+$/,
  ORDER_NUMBER_PATTERN: /^QHS-[A-Z0-9-]+$/,
  MAX_ID: 128,
  MAX_TITLE: 120,
  MAX_DESCRIPTION: 1200,
  MAX_VARIANTS: 12,
  MAX_ORDER_ITEMS: 25,
  MAX_NOTES: 400,
  MAX_IMAGE_URL: 500,
  FREE_SHIPPING_THRESHOLD: 15000,
  FLAT_SHIPPING_FEE: 350,
  PROMO_CODE: 'QHS10',
  PROMO_DISCOUNT_RATE: 0.1,
} as const;

export const ADMIN_EMAILS: readonly string[] = [
  'azka.tahir.professional@gmail.com',
  'mubashar050@yahoo.com',
];

export interface Product {
  id: string;
  sku: string;
  title: string;
  category: ProductCategory;
  material: string;
  price: number;
  compareAtPrice?: number;
  stock: number;
  variants: string[];
  description: string;
  careInstructions?: string;
  dimensions?: string;
  origin?: string;
  artworkKey: string;
  imageUrl?: string;
  featured: boolean;
  active: boolean;
  isFromFirestore?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Review {
  id: string;
  productId: string;
  authorId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: Date | null;
}

export interface CartItem {
  productId: string;
  sku: string;
  title: string;
  category: ProductCategory;
  variant: string;
  price: number;
  quantity: number;
  artworkKey: string;
  imageUrl?: string;
  maxStock: number;
}

export interface OrderLineItem {
  productId: string;
  sku: string;
  title: string;
  variant: string;
  price: number;
  quantity: number;
  artworkKey: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingStreet: string;
  shippingCity: string;
  shippingState?: string;
  shippingPostalCode: string;
  shippingCountry: string;
  deliveryNotes?: string;
  paymentMethod: PaymentMethod;
  paymentReference?: string;
  promoCode?: string;
  items: OrderLineItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  status: OrderStatus;
  trackingNumber?: string;
  adminNote?: string;
  createdAt: Date | null;
  updatedAt: Date | null;
}

export interface UserProfile {
  userId: string;
  displayName: string;
  email: string;
  phone: string;
  streetAddress: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  updatedAt?: Date | null;
}

export interface WishlistItem {
  userId: string;
  productId: string;
  title: string;
  price: number;
  category: ProductCategory;
  artworkKey: string;
  imageUrl?: string;
  addedAt: Date | null;
}

export function formatCurrency(amount: number): string {
  const formatted = new Intl.NumberFormat('en-PK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
  return `Rs. ${formatted}`;
}

export function slugifyId(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}
