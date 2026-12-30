import { X } from 'lucide-react';
import { BUSINESS_INFO } from '@/src/types/store';

export type PolicyKey = 'shipping' | 'returns' | 'privacy' | 'terms';

const POLICIES: Record<PolicyKey, { title: string; sections: { heading: string; text: string }[] }> = {
  shipping: {
    title: 'Shipping & Delivery',
    sections: [
      {
        heading: 'Dispatch from Lahore',
        text: `In-stock shawls are inspected and dispatched within 1–3 business days from ${BUSINESS_INFO.address}`,
      },
      {
        heading: 'Rates & Thresholds',
        text: 'Orders over Rs. 15,000 after discounts qualify for complimentary delivery across Pakistan. Standard delivery under Rs. 15,000 is Rs. 350.',
      },
      {
        heading: 'Order Coordination',
        text: `Our team confirms every order prior to dispatch. For urgent delivery requests, call ${BUSINESS_INFO.mobilePrimary} or ${BUSINESS_INFO.landline}.`,
      },
    ],
  },
  returns: {
    title: 'Returns & Exchanges',
    sections: [
      {
        heading: '14-Day Exchange Window',
        text: 'Unused, unwashed shawls in original packaging may be exchanged or returned within 14 days of delivery.',
      },
      {
        heading: 'How to Request',
        text: `Contact ${BUSINESS_INFO.email} or WhatsApp ${BUSINESS_INFO.mobilePrimary} with your order number (QHS-XXXX). Pending orders may be cancelled directly from your Orders page prior to dispatch.`,
      },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'Account & Delivery Details',
        text: 'Your name, email, phone number, and shipping address are stored securely in a private profile visible only to you and Qureshi Shawl House fulfillment staff.',
      },
      {
        heading: 'Reviews & Wishlists',
        text: 'Saved wishlists remain private to your account. Submitted shawl reviews display only your display name and never expose contact information.',
      },
    ],
  },
  terms: {
    title: 'Terms of Sale',
    sections: [
      {
        heading: 'Authentic Weaves',
        text: 'Hand-finished Kashmiri, Pashmina, and Jamawar shawls may exhibit subtle natural variations in weave and shade across batches.',
      },
      {
        heading: 'Payment Terms',
        text: 'Cash on Delivery orders are confirmed by phone or message before dispatch. Bank transfer orders are held for 72 hours awaiting payment confirmation.',
      },
    ],
  },
};

export function PolicyModal({
  policy,
  onClose,
}: {
  policy: PolicyKey | null;
  onClose: () => void;
}) {
  if (!policy) return null;
  const content = POLICIES[policy];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <button
        type="button"
        onClick={onClose}
        className="absolute inset-0 bg-[#1D1B18]/40 cursor-pointer"
        aria-label="Close policy dialog"
      />
      <div className="relative z-10 w-full max-w-lg bg-[#F6F4EF] border border-[#D6CFC1] p-7 sm:p-9 space-y-6">
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#D6CFC1]">
          <h2 className="font-display text-3xl font-medium text-[#1D1B18]">
            {content.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#595248] hover:text-[#1D1B18] cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-5">
          {content.sections.map((section) => (
            <div key={section.heading}>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1D1B18] mb-1.5">
                {section.heading}
              </h3>
              <p className="text-sm text-[#595248] leading-relaxed">{section.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
