import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
  toDate,
} from '@/src/lib/firebase';
import { STARTER_CATALOG } from '@/src/data/catalog';
import {
  ADMIN_EMAILS,
  CartItem,
  Order,
  OrderLineItem,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductCategory,
  SCHEMA_LIMITS,
  slugifyId,
  UserProfile,
  ViewName,
  WishlistItem,
} from '@/src/types/store';

const BAG_STORAGE_KEY = 'qhs_shopping_bag_v1';

interface ToastMessage {
  id: number;
  text: string;
  tone: 'neutral' | 'success' | 'error';
}

export interface PlaceOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingStreet: string;
  shippingCity: string;
  shippingState: string;
  shippingPostalCode: string;
  shippingCountry: string;
  deliveryNotes: string;
  paymentMethod: PaymentMethod;
  paymentReference: string;
  saveAddress: boolean;
}

interface StoreContextValue {
  // Navigation
  view: ViewName;
  selectedProductId: string | null;
  selectedCategory: ProductCategory | 'All';
  latestOrder: Order | null;
  navigate: (view: ViewName, options?: { productId?: string; category?: ProductCategory | 'All' }) => void;
  setSelectedCategory: (category: ProductCategory | 'All') => void;

  // Auth
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signIn: () => Promise<boolean>;
  signOutUser: () => Promise<void>;

  // Catalog
  products: Product[];
  catalogSyncedToDb: boolean;
  catalogLoading: boolean;
  refreshCatalog: () => Promise<void>;
  seedStarterCatalog: () => Promise<void>;
  saveProduct: (product: Omit<Product, 'createdAt' | 'updatedAt' | 'isFromFirestore'> & { isNew?: boolean }) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;

  // Bag
  cart: CartItem[];
  bagOpen: boolean;
  setBagOpen: (open: boolean) => void;
  promoCode: string;
  applyPromoCode: (code: string) => boolean;
  removePromoCode: () => void;
  cartCount: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  addToBag: (product: Product, variant: string, quantity?: number) => void;
  updateBagQty: (productId: string, variant: string, quantity: number) => void;
  removeFromBag: (productId: string, variant: string) => void;
  clearBag: () => void;

  // Profile & Wishlist
  profile: UserProfile | null;
  saveProfile: (data: Omit<UserProfile, 'userId' | 'updatedAt'>) => Promise<void>;
  wishlist: WishlistItem[];
  isWishlisted: (productId: string) => boolean;
  toggleWishlist: (product: Product) => Promise<void>;

  // Orders
  myOrders: Order[];
  allOrders: Order[];
  placeOrder: (input: PlaceOrderInput) => Promise<Order | null>;
  cancelOrder: (orderId: string) => Promise<void>;
  updateOrderAdmin: (orderId: string, status: OrderStatus, trackingNumber: string, adminNote: string) => Promise<void>;

  // Newsletter
  subscribeNewsletter: (email: string) => Promise<boolean>;

  // Toast
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'neutral' | 'success' | 'error') => void;
  dismissToast: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

function loadStoredBag(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(BAG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, SCHEMA_LIMITS.MAX_ORDER_ITEMS) as CartItem[];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<ViewName>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'All'>('All');
  const [latestOrder, setLatestOrder] = useState<Order | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);

  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);

  const [cart, setCart] = useState<CartItem[]>(loadStoredBag);
  const [bagOpen, setBagOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [allOrders, setAllOrders] = useState<Order[]>([]);

  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((text: string, tone: 'neutral' | 'success' | 'error' = 'neutral') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3600);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  // Persist shopping bag in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  // Startup connection validation
  useEffect(() => {
    void testConnection();
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (current) => {
      setUser(current);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Check admin document membership if user signed in
  useEffect(() => {
    if (!authReady || !user) {
      setIsAdminDoc(false);
      return;
    }
    if (user.emailVerified && ADMIN_EMAILS.includes((user.email || '').toLowerCase())) {
      setIsAdminDoc(true);
      return;
    }
    let cancelled = false;
    getDoc(doc(db, 'admins', user.uid))
      .then((snap) => {
        if (!cancelled) setIsAdminDoc(snap.exists());
      })
      .catch(() => {
        if (!cancelled) setIsAdminDoc(false);
      });
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const isAdmin = useMemo(() => {
    if (!user || !user.emailVerified) return false;
    return ADMIN_EMAILS.includes((user.email || '').toLowerCase()) || isAdminDoc;
  }, [user, isAdminDoc]);

  // Load public catalog (one-time getDocs)
  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    const path = 'products';
    try {
      const q = query(collection(db, path), limit(100));
      const snap = await getDocs(q);
      const loaded: Product[] = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          sku: String(data.sku ?? ''),
          title: String(data.title ?? ''),
          category: data.category as ProductCategory,
          material: String(data.material ?? ''),
          price: Number(data.price ?? 0),
          compareAtPrice: data.compareAtPrice != null ? Number(data.compareAtPrice) : undefined,
          stock: Number(data.stock ?? 0),
          variants: Array.isArray(data.variants) ? data.variants.map(String) : ['Standard'],
          description: String(data.description ?? ''),
          careInstructions: data.careInstructions ? String(data.careInstructions) : undefined,
          dimensions: data.dimensions ? String(data.dimensions) : undefined,
          origin: data.origin ? String(data.origin) : undefined,
          artworkKey: String(data.artworkKey ?? 'kashmiri-kani'),
          imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
          featured: Boolean(data.featured),
          active: data.active !== false,
          isFromFirestore: true,
          createdAt: data.createdAt,
          updatedAt: data.updatedAt,
        };
      });
      setDbProducts(loaded);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, path);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshCatalog().catch(() => {
      setCatalogLoading(false);
    });
  }, [refreshCatalog]);

  const catalogSyncedToDb = dbProducts.length > 0;
  const products = useMemo(() => {
    if (dbProducts.length > 0) return dbProducts;
    return STARTER_CATALOG;
  }, [dbProducts]);

  // Load private user profile & wishlist when signed in
  const uid = user?.uid ?? null;
  useEffect(() => {
    if (!authReady || !uid) {
      setProfile(null);
      setWishlist([]);
      return;
    }

    const profilePath = `users/${uid}/private/profile`;
    getDoc(doc(db, 'users', uid, 'private', 'profile'))
      .then((snap) => {
        if (snap.exists()) {
          const d = snap.data();
          setProfile({
            userId: uid,
            displayName: String(d.displayName ?? user?.displayName ?? ''),
            email: String(d.email ?? user?.email ?? ''),
            phone: String(d.phone ?? ''),
            streetAddress: String(d.streetAddress ?? ''),
            city: String(d.city ?? ''),
            state: String(d.state ?? ''),
            postalCode: String(d.postalCode ?? ''),
            country: String(d.country ?? ''),
            updatedAt: toDate(d.updatedAt),
          });
        } else {
          setProfile(null);
        }
      })
      .catch((error) => {
        console.warn('Could not fetch profile:', error, profilePath);
      });

    const wishlistPath = `users/${uid}/wishlist`;
    const wQuery = query(collection(db, 'users', uid, 'wishlist'), limit(50));
    const unsubWish = onSnapshot(
      wQuery,
      (snap) => {
        const items: WishlistItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            userId: String(data.userId ?? uid),
            productId: String(data.productId ?? d.id),
            title: String(data.title ?? ''),
            price: Number(data.price ?? 0),
            category: data.category as ProductCategory,
            artworkKey: String(data.artworkKey ?? 'kashmiri-kani'),
            imageUrl: data.imageUrl ? String(data.imageUrl) : undefined,
            addedAt: toDate(data.addedAt),
          };
        });
        setWishlist(items);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, wishlistPath);
      }
    );

    return unsubWish;
  }, [authReady, uid, user?.displayName, user?.email]);

  // Live sync of the client's own orders
  useEffect(() => {
    if (!authReady || !uid) {
      setMyOrders([]);
      return;
    }
    const path = 'orders';
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => parseOrderDoc(d.id, d.data()));
        list.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
        setMyOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [authReady, uid]);

  // Live sync of ALL orders (Admin view only)
  useEffect(() => {
    if (!authReady || !uid || !isAdmin) {
      setAllOrders([]);
      return;
    }
    const path = 'orders';
    const q = query(collection(db, path), limit(100));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list = snap.docs.map((d) => parseOrderDoc(d.id, d.data()));
        list.sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0));
        setAllOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );
    return unsub;
  }, [authReady, uid, isAdmin]);

  const navigate = useCallback(
    (nextView: ViewName, options?: { productId?: string; category?: ProductCategory | 'All' }) => {
      if (options?.productId) setSelectedProductId(options.productId);
      if (options?.category) setSelectedCategory(options.category);
      setView(nextView);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const signIn = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in successfully.', 'success');
      return true;
    } catch (error) {
      const code = (error as { code?: string })?.code ?? '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return false;
      }
      showToast('Could not sign in with Google. Please try again.', 'error');
      return false;
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    if (view === 'admin') setView('home');
    showToast('Signed out.', 'neutral');
  }, [showToast, view]);

  // Bag math
  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.quantity, 0), [cart]);
  const subtotal = useMemo(
    () => Number(cart.reduce((acc, item) => acc + item.price * item.quantity, 0).toFixed(2)),
    [cart]
  );
  const discount = useMemo(() => {
    if (promoCode === SCHEMA_LIMITS.PROMO_CODE && subtotal > 0) {
      return Number((subtotal * SCHEMA_LIMITS.PROMO_DISCOUNT_RATE).toFixed(2));
    }
    return 0;
  }, [promoCode, subtotal]);
  const shippingFee = useMemo(() => {
    if (subtotal === 0) return 0;
    return subtotal - discount >= SCHEMA_LIMITS.FREE_SHIPPING_THRESHOLD
      ? 0
      : SCHEMA_LIMITS.FLAT_SHIPPING_FEE;
  }, [subtotal, discount]);
  const total = useMemo(
    () => Number(Math.max(0, subtotal - discount + shippingFee).toFixed(2)),
    [subtotal, discount, shippingFee]
  );

  const applyPromoCode = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      if (normalized === SCHEMA_LIMITS.PROMO_CODE) {
        setPromoCode(normalized);
        showToast('Code QHS10 applied for 10% off.', 'success');
        return true;
      }
      showToast('That code is not valid. Try QHS10.', 'error');
      return false;
    },
    [showToast]
  );

  const removePromoCode = useCallback(() => {
    setPromoCode('');
  }, []);

  const addToBag = useCallback(
    (product: Product, variant: string, quantity = 1) => {
      if (product.stock <= 0) {
        showToast('This piece is currently out of stock.', 'error');
        return;
      }
      setCart((prev) => {
        const idx = prev.findIndex((i) => i.productId === product.id && i.variant === variant);
        if (idx >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(product.stock, updated[idx].quantity + quantity);
          updated[idx] = { ...updated[idx], quantity: nextQty, maxStock: product.stock };
          return updated;
        }
        if (prev.length >= SCHEMA_LIMITS.MAX_ORDER_ITEMS) {
          showToast('Maximum 25 distinct items per order.', 'error');
          return prev;
        }
        return [
          ...prev,
          {
            productId: product.id,
            sku: product.sku,
            title: product.title,
            category: product.category,
            variant,
            price: product.price,
            quantity: Math.min(product.stock, quantity),
            artworkKey: product.artworkKey,
            imageUrl: product.imageUrl,
            maxStock: product.stock,
          },
        ];
      });
      setBagOpen(true);
      showToast(`Added ${product.title} to your bag.`, 'success');
    },
    [showToast]
  );

  const updateBagQty = useCallback((productId: string, variant: string, quantity: number) => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter((i) => !(i.productId === productId && i.variant === variant));
      }
      return prev.map((i) =>
        i.productId === productId && i.variant === variant
          ? { ...i, quantity: Math.min(Math.max(1, quantity), i.maxStock) }
          : i
      );
    });
  }, []);

  const removeFromBag = useCallback((productId: string, variant: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.variant === variant)));
  }, []);

  const clearBag = useCallback(() => {
    setCart([]);
    setPromoCode('');
  }, []);

  const saveProfile = useCallback(
    async (data: Omit<UserProfile, 'userId' | 'updatedAt'>) => {
      if (!user) throw new Error('Please sign in first.');
      const path = `users/${user.uid}/private/profile`;
      const payload = {
        userId: user.uid,
        displayName: data.displayName.trim().slice(0, 100),
        email: (data.email || user.email || '').trim().slice(0, 160),
        phone: data.phone.trim().slice(0, 40),
        streetAddress: data.streetAddress.trim().slice(0, 200),
        city: data.city.trim().slice(0, 100),
        state: data.state.trim().slice(0, 100),
        postalCode: data.postalCode.trim().slice(0, 30),
        country: data.country.trim().slice(0, 80),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(doc(db, 'users', user.uid, 'private', 'profile'), payload);
        setProfile({
          ...payload,
          updatedAt: new Date(),
        });
        showToast('Profile and shipping address saved.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [user, showToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.some((w) => w.productId === productId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    async (product: Product) => {
      if (!user) {
        showToast('Sign in to save pieces to your wishlist.', 'neutral');
        return;
      }
      const docRef = doc(db, 'users', user.uid, 'wishlist', product.id);
      const path = `users/${user.uid}/wishlist/${product.id}`;
      try {
        if (isWishlisted(product.id)) {
          await deleteDoc(docRef);
          showToast('Removed from wishlist.', 'neutral');
        } else {
          const payload: Record<string, unknown> = {
            userId: user.uid,
            productId: product.id,
            title: product.title.slice(0, 120),
            price: product.price,
            category: product.category,
            artworkKey: product.artworkKey,
            addedAt: serverTimestamp(),
          };
          if (product.imageUrl) payload.imageUrl = product.imageUrl.slice(0, 500);
          await setDoc(docRef, payload);
          showToast('Saved to wishlist.', 'success');
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [user, isWishlisted, showToast]
  );

  const placeOrder = useCallback(
    async (input: PlaceOrderInput): Promise<Order | null> => {
      if (!user) {
        showToast('Please sign in to place your order.', 'error');
        return null;
      }
      if (cart.length === 0) {
        showToast('Your bag is empty.', 'error');
        return null;
      }

      const suffix = Math.random().toString(36).slice(2, 7).toUpperCase();
      const timestampPart = Date.now().toString(36).slice(-4).toUpperCase();
      const orderNumber = `QHS-${timestampPart}-${suffix}`;
      const orderId = `ord-${Date.now()}-${suffix.toLowerCase()}`;

      const items: OrderLineItem[] = cart.map((item) => ({
        productId: item.productId,
        sku: item.sku,
        title: item.title.slice(0, 120),
        variant: item.variant.slice(0, 120),
        price: item.price,
        quantity: item.quantity,
        artworkKey: item.artworkKey,
      }));

      const payload: Record<string, unknown> = {
        id: orderId,
        orderNumber,
        userId: user.uid,
        customerName: input.customerName.trim().slice(0, 120),
        customerEmail: input.customerEmail.trim().slice(0, 160),
        customerPhone: input.customerPhone.trim().slice(0, 40),
        shippingStreet: input.shippingStreet.trim().slice(0, 200),
        shippingCity: input.shippingCity.trim().slice(0, 100),
        shippingPostalCode: input.shippingPostalCode.trim().slice(0, 30),
        shippingCountry: input.shippingCountry.trim().slice(0, 80),
        paymentMethod: input.paymentMethod,
        items,
        subtotal,
        discount,
        shippingFee,
        total,
        status: 'pending' as OrderStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (input.shippingState.trim()) payload.shippingState = input.shippingState.trim().slice(0, 100);
      if (input.deliveryNotes.trim()) payload.deliveryNotes = input.deliveryNotes.trim().slice(0, 400);
      if (input.paymentReference.trim()) payload.paymentReference = input.paymentReference.trim().slice(0, 80);
      if (promoCode) payload.promoCode = promoCode.slice(0, 32);

      const path = `orders/${orderId}`;
      const qtyByProduct = new Map<string, { title: string; qty: number }>();
      for (const item of items) {
        const prev = qtyByProduct.get(item.productId);
        if (prev) {
          prev.qty += item.quantity;
        } else {
          qtyByProduct.set(item.productId, { title: item.title, qty: item.quantity });
        }
      }

      try {
        await runTransaction(db, async (tx) => {
          // 1. All reads first (required by Firestore transactions)
          const productUpdates: { ref: ReturnType<typeof doc>; nextStock: number }[] = [];
          for (const [productId, entry] of qtyByProduct.entries()) {
            const prodRef = doc(db, 'products', productId);
            const prodSnap = await tx.get(prodRef);
            if (prodSnap.exists()) {
              const currentStock = Number(prodSnap.data().stock ?? 0);
              if (currentStock < entry.qty) {
                throw new Error(
                  currentStock <= 0
                    ? `STOCK_ERROR:${entry.title} is now sold out.`
                    : `STOCK_ERROR:Only ${currentStock} left in stock for ${entry.title}.`
                );
              }
              productUpdates.push({ ref: prodRef, nextStock: currentStock - entry.qty });
            }
          }

          // 2. All writes atomically
          tx.set(doc(db, 'orders', orderId), payload);

          for (const upd of productUpdates) {
            tx.update(upd.ref, {
              stock: upd.nextStock,
              lastStockOrderId: orderId,
              updatedAt: serverTimestamp(),
            });
          }

          if (input.saveAddress) {
            tx.set(doc(db, 'users', user.uid, 'private', 'profile'), {
              userId: user.uid,
              displayName: input.customerName.trim().slice(0, 100),
              email: input.customerEmail.trim().slice(0, 160),
              phone: input.customerPhone.trim().slice(0, 40),
              streetAddress: input.shippingStreet.trim().slice(0, 200),
              city: input.shippingCity.trim().slice(0, 100),
              state: input.shippingState.trim().slice(0, 100),
              postalCode: input.shippingPostalCode.trim().slice(0, 30),
              country: input.shippingCountry.trim().slice(0, 80),
              updatedAt: serverTimestamp(),
            });
          }
        });

        await refreshCatalog().catch(() => undefined);

        const confirmedOrder: Order = {
          id: orderId,
          orderNumber,
          userId: user.uid,
          customerName: input.customerName.trim(),
          customerEmail: input.customerEmail.trim(),
          customerPhone: input.customerPhone.trim(),
          shippingStreet: input.shippingStreet.trim(),
          shippingCity: input.shippingCity.trim(),
          shippingState: input.shippingState.trim() || undefined,
          shippingPostalCode: input.shippingPostalCode.trim(),
          shippingCountry: input.shippingCountry.trim(),
          deliveryNotes: input.deliveryNotes.trim() || undefined,
          paymentMethod: input.paymentMethod,
          paymentReference: input.paymentReference.trim() || undefined,
          promoCode: promoCode || undefined,
          items,
          subtotal,
          discount,
          shippingFee,
          total,
          status: 'pending',
          createdAt: new Date(),
          updatedAt: new Date(),
        };

        setLatestOrder(confirmedOrder);
        clearBag();
        setView('confirmation');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast(`Order ${orderNumber} placed.`, 'success');
        return confirmedOrder;
      } catch (error) {
        if (error instanceof Error && error.message.startsWith('STOCK_ERROR:')) {
          showToast(error.message.replace('STOCK_ERROR:', ''), 'error');
          await refreshCatalog().catch(() => undefined);
          return null;
        }
        handleFirestoreError(error, OperationType.CREATE, path);
      }
    },
    [user, cart, subtotal, discount, shippingFee, total, promoCode, clearBag, refreshCatalog, showToast]
  );

  const cancelOrder = useCallback(
    async (orderId: string) => {
      const target = myOrders.find((o) => o.id === orderId);
      if (!target || target.status !== 'pending') {
        showToast('Only pending orders can be cancelled.', 'error');
        return;
      }
      const path = `orders/${orderId}`;
      const qtyByProduct = new Map<string, number>();
      for (const item of target.items) {
        qtyByProduct.set(item.productId, (qtyByProduct.get(item.productId) ?? 0) + item.quantity);
      }

      try {
        await runTransaction(db, async (tx) => {
          const orderRef = doc(db, 'orders', orderId);
          const orderSnap = await tx.get(orderRef);
          if (!orderSnap.exists()) throw new Error('Order not found.');
          if (orderSnap.data().status !== 'pending') {
            throw new Error('STATUS_LOCKED:Only pending orders can be cancelled.');
          }

          const productRestores: { ref: ReturnType<typeof doc>; nextStock: number }[] = [];
          for (const [productId, qty] of qtyByProduct.entries()) {
            const prodRef = doc(db, 'products', productId);
            const prodSnap = await tx.get(prodRef);
            if (prodSnap.exists()) {
              const currentStock = Number(prodSnap.data().stock ?? 0);
              productRestores.push({ ref: prodRef, nextStock: Math.min(100000, currentStock + qty) });
            }
          }

          tx.update(orderRef, {
            status: 'cancelled',
            updatedAt: serverTimestamp(),
          });

          for (const restore of productRestores) {
            tx.update(restore.ref, {
              stock: restore.nextStock,
              lastStockOrderId: orderId,
              updatedAt: serverTimestamp(),
            });
          }
        });

        await refreshCatalog().catch(() => undefined);
        showToast(`Order ${target.orderNumber} cancelled and stock restored.`, 'neutral');
      } catch (error) {
        if (error instanceof Error && error.message.startsWith('STATUS_LOCKED:')) {
          showToast(error.message.replace('STATUS_LOCKED:', ''), 'error');
          return;
        }
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [myOrders, refreshCatalog, showToast]
  );

  const updateOrderAdmin = useCallback(
    async (orderId: string, status: OrderStatus, trackingNumber: string, adminNote: string) => {
      if (!isAdmin) return;
      const path = `orders/${orderId}`;
      const patch: Record<string, unknown> = {
        status,
        updatedAt: serverTimestamp(),
      };
      if (trackingNumber.trim().length > 0) patch.trackingNumber = trackingNumber.trim().slice(0, 80);
      if (adminNote.trim().length > 0) patch.adminNote = adminNote.trim().slice(0, 400);

      let stockChanged = false;
      try {
        await runTransaction(db, async (tx) => {
          const orderRef = doc(db, 'orders', orderId);
          const orderSnap = await tx.get(orderRef);
          if (!orderSnap.exists()) throw new Error('Order not found.');

          const prevStatus = orderSnap.data().status as OrderStatus;
          const rawItems = Array.isArray(orderSnap.data().items) ? orderSnap.data().items : [];

          let stockDirection = 0;
          if (prevStatus !== 'cancelled' && status === 'cancelled') {
            stockDirection = 1; // Restore stock when admin cancels
          } else if (prevStatus === 'cancelled' && status !== 'cancelled') {
            stockDirection = -1; // Re-deduct stock if admin reopens a cancelled order
          }

          const productUpdates: { ref: ReturnType<typeof doc>; nextStock: number }[] = [];
          if (stockDirection !== 0) {
            const qtyByProduct = new Map<string, number>();
            for (const raw of rawItems) {
              const item = raw as { productId?: unknown; quantity?: unknown };
              const pid = String(item.productId ?? '');
              const qty = Number(item.quantity ?? 0);
              if (pid && qty > 0) {
                qtyByProduct.set(pid, (qtyByProduct.get(pid) ?? 0) + qty);
              }
            }
            for (const [productId, qty] of qtyByProduct.entries()) {
              const prodRef = doc(db, 'products', productId);
              const prodSnap = await tx.get(prodRef);
              if (prodSnap.exists()) {
                const currentStock = Number(prodSnap.data().stock ?? 0);
                productUpdates.push({
                  ref: prodRef,
                  nextStock: Math.max(0, Math.min(100000, currentStock + stockDirection * qty)),
                });
              }
            }
          }

          tx.update(orderRef, patch);
          for (const upd of productUpdates) {
            tx.update(upd.ref, {
              stock: upd.nextStock,
              lastStockOrderId: orderId,
              updatedAt: serverTimestamp(),
            });
            stockChanged = true;
          }
        });

        if (stockChanged) {
          await refreshCatalog().catch(() => undefined);
        }
        showToast(stockChanged ? 'Order and stock updated.' : 'Order updated.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [isAdmin, refreshCatalog, showToast]
  );

  const seedStarterCatalog = useCallback(async () => {
    if (!isAdmin) {
      showToast('Admin permission required.', 'error');
      return;
    }
    const path = 'products';
    try {
      const batch = writeBatch(db);
      for (const item of STARTER_CATALOG) {
        const ref = doc(db, 'products', item.id);
        const payload: Record<string, unknown> = {
          id: item.id,
          sku: item.sku,
          title: item.title,
          category: item.category,
          material: item.material,
          price: item.price,
          stock: item.stock,
          variants: item.variants,
          description: item.description,
          artworkKey: item.artworkKey,
          featured: item.featured,
          active: item.active,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (item.compareAtPrice != null) payload.compareAtPrice = item.compareAtPrice;
        if (item.careInstructions) payload.careInstructions = item.careInstructions;
        if (item.dimensions) payload.dimensions = item.dimensions;
        if (item.origin) payload.origin = item.origin;
        batch.set(ref, payload);
      }
      await batch.commit();
      await refreshCatalog();
      showToast('Starter catalog published to database.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }, [isAdmin, refreshCatalog, showToast]);

  const saveProduct = useCallback(
    async (input: Omit<Product, 'createdAt' | 'updatedAt' | 'isFromFirestore'> & { isNew?: boolean }) => {
      if (!isAdmin) {
        showToast('Admin permission required.', 'error');
        return;
      }
      const id = input.id && SCHEMA_LIMITS.ID_PATTERN.test(input.id) ? input.id : slugifyId(input.title);
      if (!id) throw new Error('Please enter a valid product title.');
      const path = `products/${id}`;
      const existingDoc = dbProducts.find((p) => p.id === id);

      const payload: Record<string, unknown> = {
        id,
        sku: input.sku.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 40),
        title: input.title.trim().slice(0, 120),
        category: input.category,
        material: input.material.trim().slice(0, 100),
        price: Number(input.price),
        stock: Math.max(0, Math.round(Number(input.stock))),
        variants: input.variants.map((v) => v.trim().slice(0, 120)).filter(Boolean).slice(0, 12),
        description: input.description.trim().slice(0, 1200),
        artworkKey: input.artworkKey.trim().toLowerCase().replace(/[^a-z0-9-]/g, '') || 'kashmiri-kani',
        featured: Boolean(input.featured),
        active: Boolean(input.active),
        updatedAt: serverTimestamp(),
      };
      if (!existingDoc) {
        payload.createdAt = serverTimestamp();
      } else if (existingDoc.createdAt) {
        payload.createdAt = existingDoc.createdAt;
      } else {
        payload.createdAt = serverTimestamp();
      }

      if (input.compareAtPrice != null && Number(input.compareAtPrice) > 0) {
        payload.compareAtPrice = Number(input.compareAtPrice);
      }
      if (input.careInstructions?.trim()) payload.careInstructions = input.careInstructions.trim().slice(0, 500);
      if (input.dimensions?.trim()) payload.dimensions = input.dimensions.trim().slice(0, 120);
      if (input.origin?.trim()) payload.origin = input.origin.trim().slice(0, 80);
      if (input.imageUrl?.trim()) payload.imageUrl = input.imageUrl.trim().slice(0, 500);

      try {
        await setDoc(doc(db, 'products', id), payload);
        await refreshCatalog();
        showToast(existingDoc ? 'Product updated.' : 'Product added to store.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [isAdmin, dbProducts, refreshCatalog, showToast]
  );

  const deleteProduct = useCallback(
    async (productId: string) => {
      if (!isAdmin) return;
      const path = `products/${productId}`;
      try {
        await deleteDoc(doc(db, 'products', productId));
        await refreshCatalog();
        showToast('Product removed from catalog.', 'neutral');
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, path);
      }
    },
    [isAdmin, refreshCatalog, showToast]
  );

  const subscribeNewsletter = useCallback(
    async (email: string) => {
      if (!user) {
        showToast('Please sign in first to join seasonal dispatches.', 'neutral');
        return false;
      }
      const clean = email.trim().toLowerCase().slice(0, 160);
      if (!clean.includes('@')) {
        showToast('Please enter a valid email address.', 'error');
        return false;
      }
      const subId = `sub-${user.uid.slice(0, 24)}`;
      const path = `newsletter/${subId}`;
      try {
        await setDoc(doc(db, 'newsletter', subId), {
          email: clean,
          userId: user.uid,
          createdAt: serverTimestamp(),
        });
        showToast('Subscribed to QHS seasonal dispatches.', 'success');
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, path);
      }
    },
    [user, showToast]
  );

  const value: StoreContextValue = {
    view,
    selectedProductId,
    selectedCategory,
    latestOrder,
    navigate,
    setSelectedCategory,
    user,
    authReady,
    isAdmin,
    signIn,
    signOutUser,
    products,
    catalogSyncedToDb,
    catalogLoading,
    refreshCatalog,
    seedStarterCatalog,
    saveProduct,
    deleteProduct,
    cart,
    bagOpen,
    setBagOpen,
    promoCode,
    applyPromoCode,
    removePromoCode,
    cartCount,
    subtotal,
    discount,
    shippingFee,
    total,
    addToBag,
    updateBagQty,
    removeFromBag,
    clearBag,
    profile,
    saveProfile,
    wishlist,
    isWishlisted,
    toggleWishlist,
    myOrders,
    allOrders,
    placeOrder,
    cancelOrder,
    updateOrderAdmin,
    subscribeNewsletter,
    toast,
    showToast,
    dismissToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

function parseOrderDoc(id: string, data: Record<string, unknown>): Order {
  return {
    id,
    orderNumber: String(data.orderNumber ?? id),
    userId: String(data.userId ?? ''),
    customerName: String(data.customerName ?? ''),
    customerEmail: String(data.customerEmail ?? ''),
    customerPhone: String(data.customerPhone ?? ''),
    shippingStreet: String(data.shippingStreet ?? ''),
    shippingCity: String(data.shippingCity ?? ''),
    shippingState: data.shippingState ? String(data.shippingState) : undefined,
    shippingPostalCode: String(data.shippingPostalCode ?? ''),
    shippingCountry: String(data.shippingCountry ?? ''),
    deliveryNotes: data.deliveryNotes ? String(data.deliveryNotes) : undefined,
    paymentMethod: (data.paymentMethod === 'bank_transfer' ? 'bank_transfer' : 'cod') as PaymentMethod,
    paymentReference: data.paymentReference ? String(data.paymentReference) : undefined,
    promoCode: data.promoCode ? String(data.promoCode) : undefined,
    items: Array.isArray(data.items)
      ? data.items.map((raw) => {
          const i = raw as Record<string, unknown>;
          return {
            productId: String(i.productId ?? ''),
            sku: String(i.sku ?? ''),
            title: String(i.title ?? ''),
            variant: String(i.variant ?? ''),
            price: Number(i.price ?? 0),
            quantity: Number(i.quantity ?? 1),
            artworkKey: String(i.artworkKey ?? 'kashmiri-kani'),
          };
        })
      : [],
    subtotal: Number(data.subtotal ?? 0),
    discount: Number(data.discount ?? 0),
    shippingFee: Number(data.shippingFee ?? 0),
    total: Number(data.total ?? 0),
    status: (data.status as OrderStatus) || 'pending',
    trackingNumber: data.trackingNumber ? String(data.trackingNumber) : undefined,
    adminNote: data.adminNote ? String(data.adminNote) : undefined,
    createdAt: toDate(data.createdAt),
    updatedAt: toDate(data.updatedAt),
  };
}
