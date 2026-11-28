'use client';
import React, { useState, useEffect } from 'react';
import { formatApiError, fetchClient } from '@/lib/apiClient';
import { savePendingPdf } from '@/lib/pdfStorage';

// ─── Icons ────────────────────────────────────────────────────────────────────
const LockIcon = () => (
  <svg className="w-3.5 h-3.5 text-brand-green" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
  </svg>
);
const LoadingSpinner = () => (
  <svg className="animate-spin w-5 h-5 text-white" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
  </svg>
);
const CheckIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

interface ApiTemplateHomeItem {
  id: number;
  template: number;
  template_name: string;
  price: string;
  has_discount: boolean;
  discount_price: string;
  is_free: boolean;
  final_price: string;
}

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  /** The builder slug of the current template, e.g. "template-1", "template-2", "template-3" */
  builderSlug?: string;
  /** Optional function to generate and return the resume PDF Blob before redirecting to payment */
  onPreparePdf?: () => Promise<Blob | null>;
}

function persistActiveBuilderSlug(slug: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('active_builder_slug', slug);
  localStorage.setItem('active_builder_updated_at', String(Date.now()));
  const maxAge = 60 * 60 * 24;
  document.cookie = `active_builder_slug=${encodeURIComponent(slug)}; path=/; max-age=${maxAge}; SameSite=Lax`;
  if (window.location.hostname === 'aynemra.site' || window.location.hostname.endsWith('.aynemra.site')) {
    document.cookie = `active_builder_slug=${encodeURIComponent(slug)}; domain=.aynemra.site; path=/; max-age=${maxAge}; SameSite=Lax`;
  }
}

export default function PaymentModal({ isOpen, onClose, onSuccess, builderSlug, onPreparePdf }: PaymentModalProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [priceDisplay, setPriceDisplay] = useState<string | null>(null);
  const [resolvedTemplateId, setResolvedTemplateId] = useState<number | null>(null);
  const [isFreeTemplate, setIsFreeTemplate] = useState<boolean>(false);

  // Dynamically resolve template_id and price from the backend live templates
  useEffect(() => {
    if (!isOpen) return;

    setIsProcessing(false);
    setStatusMessage(null);
    setErrorMessage(null);

    const resolveBackendTemplate = async () => {
      try {
        const details = await fetchClient<ApiTemplateHomeItem[]>('product/home/cv-templates/', {}, false, false);
        if (Array.isArray(details) && details.length > 0) {
          const sorted = [...details].sort((a, b) => a.id - b.id);
          
          // Map builderSlug to the corresponding slot index
          let slotIndex = 0;
          if (builderSlug === 'template-2') slotIndex = 1;
          else if (builderSlug === 'template-3') slotIndex = 2;

          const item = sorted[slotIndex] || sorted[0];
          if (item) {
            // In backend, template_id in /payments/initiate/ refers to item.template (the TemplateName ID)
            setResolvedTemplateId(item.template);
            const isFree = Boolean(item.is_free) || parseFloat(item.final_price || item.price || '0') <= 0;
            setIsFreeTemplate(isFree);

            if (isFree) {
              setPriceDisplay('Free');
            } else {
              const displayAmt = item.has_discount && item.discount_price !== '0.00' ? item.discount_price : item.price;
              setPriceDisplay(`BDT ${displayAmt}`);
            }
          }
        }
      } catch (err) {
        console.warn('Could not load live pricing for template', err);
      }
    };

    resolveBackendTemplate();
  }, [isOpen, builderSlug]);

  if (!isOpen) return null;

  const handlePay = async () => {
    // If it's identified as free, bypass payment and trigger immediate download
    if (isFreeTemplate) {
      onSuccess();
      return;
    }

    setIsProcessing(true);
    setStatusMessage('Preparing your CV document…');
    setErrorMessage(null);

    // Save active template slug for post-payment recovery (localStorage + cross-subdomain cookie)
    const activeSlug = builderSlug || 'template-3';
    persistActiveBuilderSlug(activeSlug);

    // Pre-generate PDF Blob and store in IndexedDB
    if (onPreparePdf) {
      try {
        setStatusMessage('Generating high-resolution PDF…');
        const pdfBlob = await onPreparePdf();
        if (pdfBlob) {
          await savePendingPdf(pdfBlob, activeSlug);
        }
      } catch (err) {
        console.warn('[PaymentModal] Pre-generating PDF failed:', err);
      }
    }

    setStatusMessage('Connecting to aamarPay Gateway…');

    try {
      const accessToken = typeof window !== 'undefined'
        ? (localStorage.getItem('access_token') ?? '')
        : '';

      // Determine templateId to send
      let targetId = resolvedTemplateId;
      if (!targetId) {
        // Fallback fetch if not yet resolved
        const details = await fetchClient<ApiTemplateHomeItem[]>('product/home/cv-templates/', {}, false, false);
        const sorted = [...details].sort((a, b) => a.id - b.id);
        let slotIndex = 0;
        if (builderSlug === 'template-2') slotIndex = 1;
        else if (builderSlug === 'template-3') slotIndex = 2;
        const item = sorted[slotIndex] || sorted[0];
        targetId = item?.template;
      }

      if (!targetId) {
        throw new Error('Template pricing information not found in database.');
      }

      const res = await fetch('/api/payment/aamarpay/init', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({ template_id: targetId }),
      });

      const data = await res.json();

      // Handle the case where backend says template is free
      const errStr = Array.isArray(data?.error) ? data.error.join(' ') : String(data?.error || '');
      if (errStr.toLowerCase().includes('free template') || errStr.toLowerCase().includes('payment is not required')) {
        setIsProcessing(false);
        setStatusMessage(null);
        onSuccess();
        return;
      }

      if (!res.ok) {
        throw new Error(errStr || data?.detail || 'Payment initiation failed.');
      }

      const { payment_url, amount, currency } = data;

      if (amount && currency) {
        setPriceDisplay(`${currency} ${amount}`);
      }

      if (payment_url) {
        setStatusMessage('Redirecting to aamarPay Secure Gateway…');
        await new Promise((r) => setTimeout(r, 600));
        window.location.href = payment_url;
      } else {
        // No payment_url means template is free or already paid
        setIsProcessing(false);
        setStatusMessage(null);
        onSuccess();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? formatApiError(err.message) : 'An unexpected error occurred.';
      setErrorMessage(msg);
      setIsProcessing(false);
      setStatusMessage(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex justify-center items-center bg-gray-900/50 backdrop-blur-sm print:hidden p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-[460px] p-6 sm:p-8 relative flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          disabled={isProcessing}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 disabled:opacity-30 transition-colors p-1 rounded-lg hover:bg-gray-100"
          aria-label="Close"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        {/* Processing State */}
        {isProcessing ? (
          <div className="flex flex-col items-center justify-center py-12 gap-5">
            <div className="w-16 h-16 rounded-full bg-brand-purple/10 flex items-center justify-center">
              <LoadingSpinner />
            </div>
            <div className="text-center space-y-1">
              <p className="text-sm font-bold text-brand-purple tracking-wide">
                {statusMessage || 'Processing…'}
              </p>
              <p className="text-xs text-gray-400">Please do not close this window</p>
            </div>
          </div>
        ) : (
          <>
            {/* Gateway Badge */}
            <div className="text-center mb-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 text-white text-[11px] font-bold mb-3 shadow-sm">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>aamarPay Secure Gateway</span>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 tracking-tight font-heading">
                {isFreeTemplate ? 'Download Resume' : 'Unlock HD Download'}
              </h2>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                {isFreeTemplate 
                  ? 'This template is free! Download your ATS-compliant PDF resume right now.'
                  : 'One-time payment to download your ATS-compliant, watermark-free PDF resume.'
                }
              </p>
            </div>

            {/* Price Banner */}
            {priceDisplay && (
              <div className="bg-gradient-to-r from-purple-50 to-emerald-50 border border-purple-100/80 rounded-2xl p-4 mb-5 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block">One-Time Access</span>
                  <span className="text-2xl font-extrabold text-brand-charcoal font-heading">{priceDisplay}</span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-brand-green/20 text-brand-green-hover px-2 py-0.5 rounded-full">
                    Lifetime File
                  </span>
                  <span className="block text-[11px] text-gray-400 mt-0.5">No recurring fees</span>
                </div>
              </div>
            )}

            {/* What you get */}
            <ul className="mb-5 space-y-2">
              {[
                'Watermark-free high-resolution PDF',
                'ATS-optimised formatting',
                'Lifetime download access',
                isFreeTemplate ? '100% Free download' : 'Secure via aamarPay (bKash · Nagad · Cards)',
              ].map((item) => (
                <li key={item} className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="text-brand-green flex-shrink-0"><CheckIcon /></span>
                  {item}
                </li>
              ))}
            </ul>

            {/* Error message */}
            {errorMessage && (
              <div className="mb-4 px-3 py-2 rounded-xl bg-red-50 border border-red-100 text-xs text-red-700">
                {errorMessage}
              </div>
            )}

            {/* Pay / Download Button */}
            <button
              onClick={handlePay}
              disabled={isProcessing}
              className="w-full bg-brand-purple hover:bg-brand-purple-hover disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl py-3.5 text-sm transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
            >
              {isFreeTemplate ? (
                <>
                  <CheckIcon />
                  Download Free PDF
                </>
              ) : (
                <>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/>
                  </svg>
                  Proceed to Payment
                </>
              )}
            </button>

            {/* Security note */}
            <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-center gap-2 text-[11px] text-gray-400">
              <LockIcon />
              <span>256-bit encrypted · Powered by aamarPay</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
