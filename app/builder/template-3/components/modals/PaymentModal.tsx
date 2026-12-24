'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  formatApiError,
  fetchClient,
  refreshAccessToken,
  ensureValidAccessTokenWithStatus,
  syncSessionCookiesIfAuthed,
} from '@/lib/apiClient';
import { savePendingPdf } from '@/lib/pdfStorage';
import {
  beginExportTransaction,
  updateExportTransaction,
  triggerPdfDownload,
} from '@/lib/paymentClient';

// ─── Icons ────────────────────────────────────────────────────────────────────
const LockIcon = () => (
  <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
    />
  </svg>
);

const LoadingSpinner = () => (
  <svg className="animate-spin w-6 h-6 text-brand-green" fill="none" viewBox="0 0 24 24">
    <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3.5" />
    <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
);

const CheckIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const CardIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
    <line x1="1" y1="10" x2="23" y2="10" />
  </svg>
);

const SparklesIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
  </svg>
);

const CloseIcon = () => (
  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

const AlertIcon = () => (
  <svg className="w-4 h-4 text-red-600 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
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
  onSuccess?: () => void;
  /** The builder slug of the current template, e.g. "template-1", "template-2", "template-3" */
  builderSlug?: string;
  /** Optional function to generate and return the resume PDF Blob before redirecting to payment */
  onPreparePdf?: () => Promise<Blob | null>;
}

export default function PaymentModal({
  isOpen,
  onClose,
  builderSlug,
  onPreparePdf,
}: PaymentModalProps) {
  const router = useRouter();
  const [isProcessing, setIsProcessing] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [priceDisplay, setPriceDisplay] = useState<string | null>(null);
  const [originalPriceDisplay, setOriginalPriceDisplay] = useState<string | null>(null);
  const [templateLabel, setTemplateLabel] = useState<string | null>(null);
  const [resolvedTemplateId, setResolvedTemplateId] = useState<number | null>(null);
  const [isFreeTemplate, setIsFreeTemplate] = useState<boolean>(false);
  const txLockRef = useRef(false);

  const handleSafeClose = useCallback(() => {
    if (!isProcessing) onClose();
  }, [isProcessing, onClose]);

  // Reset lock & spinner if user presses browser Back from UddoktaPay (bfcache restore)
  useEffect(() => {
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        txLockRef.current = false;
        setIsProcessing(false);
        setStatusMessage(null);
      }
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  // Close on Escape key when not actively redirecting
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleSafeClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleSafeClose]);

  // Dynamically resolve template_id and price from backend live templates
  useEffect(() => {
    if (!isOpen) return;

    // txLockRef.current = false;
    // setIsProcessing(false);
    // setStepIndex(0);
    // setStatusMessage(null);
    // setErrorMessage(null);
    // setOriginalPriceDisplay(null);
    syncSessionCookiesIfAuthed();

    const resolveBackendTemplate = async () => {
      try {
        const details = await fetchClient<ApiTemplateHomeItem[]>('product/home/cv-templates/', {}, false, false);
        if (Array.isArray(details) && details.length > 0) {
          const sorted = [...details].sort((a, b) => a.id - b.id);

          let slotIndex = 0;
          if (builderSlug === 'template-2') slotIndex = 1;
          else if (builderSlug === 'template-3') slotIndex = 2;

          const item = sorted[slotIndex] || sorted[0];
          if (item) {
            setResolvedTemplateId(item.template);
            setTemplateLabel(item.template_name || null);

            const isFree = Boolean(item.is_free) || parseFloat(item.final_price || item.price || '0') <= 0;
            setIsFreeTemplate(isFree);

            if (isFree) {
              setPriceDisplay('Free');
            } else if (item.has_discount && item.discount_price !== '0.00') {
              setPriceDisplay(`BDT ${item.discount_price}`);
              setOriginalPriceDisplay(`BDT ${item.price}`);
            } else {
              setPriceDisplay(`BDT ${item.price}`);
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

  const completeFreeExportTransaction = (slug: string, blob: Blob) => {
    const freeTxn = `FREE-${Date.now()}`;
    const filename = `Aynemra_Resume_${slug.replace('-', '_').toUpperCase()}.pdf`;

    // Trigger download inside user-initiated flow and allow a brief tick before route transition
    triggerPdfDownload(blob, filename);

    updateExportTransaction({
      phase: 'COMMITTED',
      isFree: true,
      gatewayTxnId: freeTxn,
    });

    window.setTimeout(() => {
      onClose();
      router.push(
        `/payment/success?template=${encodeURIComponent(slug)}&status=free&transaction_id=${encodeURIComponent(freeTxn)}&dl_started=1`
      );
    }, 250);
  };

  const handlePay = async () => {
    if (txLockRef.current) return;
    txLockRef.current = true;

    setIsProcessing(true);
    setStepIndex(0);
    setStatusMessage('Preparing your CV document…');
    setErrorMessage(null);

    const activeSlug = builderSlug || 'template-3';
    syncSessionCookiesIfAuthed();
    const tx = beginExportTransaction(activeSlug);

    // ── Phase 1: Prepare & Atomically Persist PDF ───────────────────────────
    let preparedBlob: Blob | null = null;
    try {
      if (!onPreparePdf) {
        throw new Error('PDF generator is not available.');
      }

      setStepIndex(1);
      setStatusMessage('Generating PDF…');

      const pdfBlob = await onPreparePdf();

      if (!pdfBlob || pdfBlob.size === 0) {
        throw new Error('PDF generation returned an empty file.');
      }

      const persisted = await savePendingPdf(pdfBlob, activeSlug, tx.txId);
      if (!persisted) {
        console.warn('[PaymentModal] Local binary cache unavailable; state fallback remains active.');
      }

      preparedBlob = pdfBlob;
      updateExportTransaction({ phase: 'PREPARED' });
    } catch (err) {
      console.error('[PaymentModal] PDF preparation failed:', err);
      updateExportTransaction({ phase: 'FAILED' });
      const detail = err instanceof Error ? err.message : '';
      setErrorMessage(
        detail ? `PDF generation failed: ${detail}` : 'Failed to generate PDF. Please try again.'
      );
      setIsProcessing(false);
      setStatusMessage(null);
      txLockRef.current = false;
      return;
    }

    // ── Phase 2a: Free Template Flow ($0.00 / is_free) ──────────────────────
    if (isFreeTemplate && preparedBlob) {
      setStepIndex(2);
      setStatusMessage('Starting download & opening confirmation…');
      completeFreeExportTransaction(activeSlug, preparedBlob);
      return;
    }

    // ── Phase 2b: Paid Template Flow (UddoktaPay Gateway) ─────────────────────
    setStepIndex(2);
    setStatusMessage('Connecting to Payment Gateway…');

    try {
      const authState = await ensureValidAccessTokenWithStatus();
      if (authState.status === 'invalid') {
        throw new Error('Your session has expired. Please sign in again before payment.');
      }
      if (authState.status === 'transient_error') {
        throw new Error('Temporary network issue verifying your session. Please try again.');
      }
      let accessToken = authState.access;

      let targetId = resolvedTemplateId;
      let isServerFree = false;

      if (!targetId) {
        const details = await fetchClient<ApiTemplateHomeItem[]>('product/home/cv-templates/', {}, false, false);
        const sorted = [...details].sort((a, b) => a.id - b.id);
        let slotIndex = 0;
        if (builderSlug === 'template-2') slotIndex = 1;
        else if (builderSlug === 'template-3') slotIndex = 2;
        const item = sorted[slotIndex] || sorted[0];
        targetId = item?.template;
        isServerFree = Boolean(item?.is_free) || parseFloat(item?.final_price || item?.price || '0') <= 0;
      }

      if (isServerFree && preparedBlob) {
        completeFreeExportTransaction(activeSlug, preparedBlob);
        return;
      }

      if (!targetId) {
        throw new Error('Template pricing information not found in database.');
      }

      const callInit = (token: string) =>
        fetch('/api/payment/uddoktapay/init', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            template_id: targetId,
            gateway: 'uddoktapay',
          }),
        });

      let res = await callInit(accessToken);

      // Refresh expired JWT token once on 401 and retry
      if (res.status === 401) {
        const refreshed = await refreshAccessToken();
        if (refreshed) {
          accessToken = refreshed;
          res = await callInit(accessToken);
        }
      }

      const rawResText = await res.text();
      let data: Record<string, unknown> = {};
      try {
        data = rawResText ? (JSON.parse(rawResText) as Record<string, unknown>) : {};
      } catch {
        throw new Error(`Payment gateway proxy error (${res.status}). Please try again.`);
      }

      const errStr = Array.isArray(data?.error) ? data.error.join(' ') : String(data?.error || '');
      if (
        (errStr.toLowerCase().includes('free template') ||
          errStr.toLowerCase().includes('payment is not required')) &&
        preparedBlob
      ) {
        completeFreeExportTransaction(activeSlug, preparedBlob);
        return;
      }

      if (!res.ok) {
        throw new Error(errStr || String(data?.detail || '') || 'Payment initiation failed.');
      }

      const { payment_url, amount, currency, payment_id, transaction_id } = data as {
        payment_url?: string;
        amount?: string;
        currency?: string;
        payment_id?: number;
        transaction_id?: string;
      };

      if (amount && currency) {
        setPriceDisplay(`${currency} ${amount}`);
        setOriginalPriceDisplay(null);
      }

      if (payment_url) {
        updateExportTransaction({
          phase: 'AWAITING_PAYMENT',
          gatewayTxnId: transaction_id,
          paymentId: payment_id,
        });
        setStatusMessage('Redirecting to Payment Secure Checkout…');
        await new Promise((r) => setTimeout(r, 350));
        window.location.href = payment_url;
      } else if (preparedBlob) {
        completeFreeExportTransaction(activeSlug, preparedBlob);
      }
    } catch (err: unknown) {
      updateExportTransaction({ phase: 'FAILED' });
      const msg = err instanceof Error ? formatApiError(err.message) : 'An unexpected error occurred.';
      setErrorMessage(msg);
      setIsProcessing(false);
      setStatusMessage(null);
      txLockRef.current = false;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-modal-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4 print:hidden"
      onClick={handleSafeClose}
    >
      <div
        className="relative w-full max-w-[420px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_20px_60px_-20px_rgba(15,23,42,0.30)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleSafeClose}
          disabled={isProcessing}
          aria-label="Close modal"
          className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:pointer-events-none disabled:opacity-40"
        >
          <CloseIcon />
        </button>

        {isProcessing ? (
          <div className="flex flex-col items-center px-6 py-12 text-center sm:px-8">
            <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50">
              <LoadingSpinner />
            </div>

            <h3 className="text-lg font-semibold tracking-tight text-slate-900">
              {statusMessage || 'Processing your request…'}
            </h3>

            <p className="mt-2 max-w-[280px] text-sm leading-5 text-slate-500">
              Please keep this window open while your PDF is being prepared.
            </p>
          </div>
        ) : (
          <div className="px-6 pb-6 pt-7 sm:px-8 sm:pb-7">
            <div className="pr-8">
              <p className="text-xs font-bold uppercase tracking-[0.12em] text-emerald-700">
                {isFreeTemplate ? 'Free export' : 'Secure checkout'}
              </p>

              <h2
                id="payment-modal-title"
                className="mt-2 text-2xl font-bold tracking-tight text-slate-900"
              >
                {isFreeTemplate ? 'Download your resume' : 'Export your resume'}
              </h2>

              <p className="mt-1.5 text-sm leading-5 text-slate-500">
                {isFreeTemplate
                  ? 'Your resume is ready to export as a PDF.'
                  : 'Get a clean, watermark-free PDF of your resume.'}
              </p>
            </div>

            {priceDisplay && (
              <div className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                  <span className="text-sm font-medium text-slate-600">
                    {isFreeTemplate ? 'Export type' : 'Selected plan'}
                  </span>

                  <span className="inline-flex items-center rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    {isFreeTemplate ? 'Free' : 'Paid'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-4 bg-slate-50/70 px-4 py-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Payment total
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {isFreeTemplate ? 'PDF export' : 'One-time payment'}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-xl font-semibold tracking-tight text-brand-green tabular-nums">
                      {priceDisplay}
                    </p>

                    {originalPriceDisplay && (
                      <p className="mt-1 text-xs font-medium text-slate-400 line-through">
                        {originalPriceDisplay}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {!isFreeTemplate && (
              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">Accepted methods</span>
                <span className="text-xs font-medium">
                  <span className="text-pink-700">bKash </span>
                  <span className="text-red-500">· Nagad </span>
                  <span className="text-blue-950">· Visa </span>
                  <span className="text-amber-950">· Mastercard</span>
                </span>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
              >
                <AlertIcon />
                <span className="leading-5">{errorMessage}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handlePay}
              disabled={isProcessing}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-green px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:brightness-95 active:scale-[0.99] disabled:pointer-events-none disabled:opacity-50"
            >
              {isFreeTemplate ? (
                <>
                  <SparklesIcon />
                  <span>Download PDF</span>
                </>
              ) : (
                <>
                  <CardIcon />
                  <span>
                    {priceDisplay ? `Continue · ${priceDisplay}` : 'Proceed to payment'}
                  </span>
                </>
              )}
            </button>

            <div className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400">
              <LockIcon />
              <span>Secure payment · Powered by UddoktaPay</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
