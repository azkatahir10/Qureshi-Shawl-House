import { FormEvent, useEffect, useState } from 'react';
import { LogOut, Trash2 } from 'lucide-react';
import { useStore } from '@/src/context/StoreContext';
import { ProductArtwork } from '@/src/components/ProductArtwork';
import { formatCurrency } from '@/src/types/store';

export function AccountView() {
  const {
    user,
    isAdmin,
    profile,
    saveProfile,
    signIn,
    signOutUser,
    wishlist,
    products,
    addToBag,
    toggleWishlist,
    navigate,
  } = useStore();

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDisplayName(profile?.displayName || user?.displayName || '');
    setPhone(profile?.phone || '');
    setStreetAddress(profile?.streetAddress || '');
    setCity(profile?.city || '');
    setState(profile?.state || '');
    setPostalCode(profile?.postalCode || '');
    setCountry(profile?.country || '');
  }, [profile, user]);

  if (!user) {
    return (
      <main className="max-w-[700px] mx-auto px-5 sm:px-8 py-20 text-center space-y-5">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#766E62]">
          Client Account
        </p>
        <h1 className="font-display text-4xl font-medium text-[#1D1B18]">
          Your QHS Account
        </h1>
        <p className="text-sm text-[#595248] max-w-md mx-auto leading-relaxed">
          Sign in to save your shipping address, keep a wishlist of favorite pieces, and manage your orders across devices.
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

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProfile({
        displayName: displayName || user.displayName || 'Client',
        email: user.email || '',
        phone,
        streetAddress,
        city,
        state,
        postalCode,
        country,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="max-w-[1100px] mx-auto px-5 sm:px-8 py-12 sm:py-16 space-y-16">
      {/* Header */}
      <div className="pb-6 border-b border-[#D6CFC1] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#766E62] mb-2">
            {isAdmin ? 'Store Administrator' : 'Client Account'}
          </p>
          <h1 className="font-display text-4xl font-medium text-[#1D1B18]">
            {user.displayName || user.email}
          </h1>
          <p className="text-sm text-[#766E62] mt-1">{user.email}</p>
        </div>

        <div className="flex items-center gap-4">
          {isAdmin && (
            <button
              type="button"
              onClick={() => navigate('admin')}
              className="px-5 py-2 bg-[#8B2B19] text-[#F6F4EF] text-xs font-medium hover:bg-[#6E2113] cursor-pointer"
            >
              Open Store Admin
            </button>
          )}
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#595248] hover:text-[#1D1B18] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Private shipping profile */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-4 space-y-2">
          <h2 className="font-display text-2xl font-medium text-[#1D1B18]">
            Saved Shipping Details
          </h2>
          <p className="text-sm text-[#595248] leading-relaxed">
            Stored privately under your account to autofill future checkouts. Only you and the store fulfillment team can view this information on placed orders.
          </p>
        </div>

        <form onSubmit={handleSave} className="lg:col-span-8 bg-[#EFECE5] border border-[#D6CFC1] p-6 sm:p-8 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#595248] mb-1.5">Full name</label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                maxLength={100}
                className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#595248] mb-1.5">Phone</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                maxLength={40}
                className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#595248] mb-1.5">Street address</label>
              <input
                type="text"
                value={streetAddress}
                onChange={(e) => setStreetAddress(e.target.value)}
                maxLength={200}
                className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#595248] mb-1.5">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                maxLength={100}
                className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#595248] mb-1.5">State / Province</label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                maxLength={100}
                className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#595248] mb-1.5">Postal code</label>
              <input
                type="text"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                maxLength={30}
                className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#595248] mb-1.5">Country</label>
              <input
                type="text"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                maxLength={80}
                className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#D6CFC1] text-sm text-[#1D1B18] focus:outline-none focus:border-[#8B2B19]"
              />
            </div>
          </div>
          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#1D1B18] text-[#F6F4EF] text-sm font-medium hover:bg-[#8B2B19] transition-colors cursor-pointer disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Address'}
            </button>
          </div>
        </form>
      </section>

      {/* Saved Wishlist */}
      <section className="pt-12 border-t border-[#D6CFC1] space-y-6">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-3xl font-medium text-[#1D1B18]">
            Saved Wishlist
          </h2>
          <span className="text-xs text-[#766E62] tabular-nums">
            {wishlist.length} {wishlist.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {wishlist.length === 0 ? (
          <p className="text-sm text-[#766E62] py-6">
            Click the heart icon on any piece in the shop to save it here.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {wishlist.map((item) => {
              const liveProduct = products.find((p) => p.id === item.productId);
              return (
                <div key={item.productId} className="space-y-3">
                  <button
                    type="button"
                    onClick={() => navigate('product', { productId: item.productId })}
                    className="block aspect-[4/5] w-full bg-[#ECE8E0] overflow-hidden cursor-pointer"
                  >
                    <ProductArtwork
                      artworkKey={item.artworkKey}
                      imageUrl={item.imageUrl}
                      title={item.title}
                    />
                  </button>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#766E62]">{item.category}</p>
                      <h3 className="text-sm font-medium text-[#1D1B18]">{item.title}</h3>
                      <p className="text-sm text-[#1D1B18] tabular-nums mt-0.5">
                        {formatCurrency(liveProduct?.price ?? item.price)}
                      </p>
                    </div>
                    {liveProduct && (
                      <button
                        type="button"
                        onClick={() => void toggleWishlist(liveProduct)}
                        aria-label={`Remove ${item.title} from wishlist`}
                        className="text-[#766E62] hover:text-[#8B2B19] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {liveProduct && (
                    <button
                      type="button"
                      disabled={liveProduct.stock <= 0}
                      onClick={() =>
                        addToBag(liveProduct, liveProduct.variants[0] || 'Standard', 1)
                      }
                      className="w-full py-2 border border-[#1D1B18] text-xs font-medium text-[#1D1B18] hover:bg-[#1D1B18] hover:text-[#F6F4EF] transition-colors cursor-pointer disabled:opacity-40"
                    >
                      {liveProduct.stock <= 0 ? 'Out of Stock' : 'Move to Bag'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
