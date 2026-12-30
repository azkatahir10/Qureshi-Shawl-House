/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { X } from 'lucide-react';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { StoreProvider, useStore } from '@/src/context/StoreContext';
import { Header } from '@/src/components/Header';
import { Footer } from '@/src/components/Footer';
import { BagDrawer } from '@/src/components/BagDrawer';
import { HomeView } from '@/src/components/HomeView';
import { ShopView } from '@/src/components/ShopView';
import { ProductDetailView } from '@/src/components/ProductDetailView';
import { CraftView } from '@/src/components/CraftView';
import { CheckoutView } from '@/src/components/CheckoutView';
import { ConfirmationView } from '@/src/components/ConfirmationView';
import { OrdersView } from '@/src/components/OrdersView';
import { AccountView } from '@/src/components/AccountView';
import { AdminView } from '@/src/components/AdminView';
import { PolicyKey, PolicyModal } from '@/src/components/PolicyModal';

function StoreShell() {
  const { view, toast, dismissToast } = useStore();
  const [policyOpen, setPolicyOpen] = useState<PolicyKey | null>(null);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4EF] text-[#1D1B18]">
      <Header />

      <div className="flex-1">
        {view === 'home' && <HomeView />}
        {view === 'shop' && <ShopView />}
        {view === 'product' && <ProductDetailView />}
        {view === 'craft' && <CraftView />}
        {view === 'checkout' && <CheckoutView />}
        {view === 'confirmation' && <ConfirmationView />}
        {view === 'orders' && <OrdersView />}
        {view === 'account' && <AccountView />}
        {view === 'admin' && <AdminView />}
      </div>

      <Footer onOpenPolicy={setPolicyOpen} />
      <BagDrawer />
      <PolicyModal policy={policyOpen} onClose={() => setPolicyOpen(null)} />

      {/* Quiet accessible toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 max-w-sm px-5 py-3 border text-sm flex items-center gap-3 shadow-sm ${
            toast.tone === 'error'
              ? 'bg-[#F3E8E5] border-[#8B2B19] text-[#6E2113]'
              : toast.tone === 'success'
              ? 'bg-[#E9EFEA] border-[#3D5242] text-[#28382C]'
              : 'bg-[#1D1B18] border-[#1D1B18] text-[#F6F4EF]'
          }`}
        >
          <span>{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="opacity-70 hover:opacity-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <StoreShell />
      </StoreProvider>
    </ErrorBoundary>
  );
}
