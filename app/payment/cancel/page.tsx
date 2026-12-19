
'use client';
import React, { Suspense, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { syncSessionCookiesIfAuthed } from '@/lib/apiClient';
import {
  detectActiveBuilderSlug,
  formatBuilderSlugLabel,
  updateExportTransaction,
} from '@/lib/paymentClient';

// ─── Icons ────────────────────────────────────────────────────────────────────
const InfoCircleIcon = () => (
  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500">
    <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const EditIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
  </svg>
);

const TemplatesIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" />
  </svg>
);

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const transaction_id = searchParams.get('transaction_id') ?? '';
  const templateParam = searchParams.get('template');

  // Derive template slug directly from URL instead of using state.
  const templateSlug = detectActiveBuilderSlug(templateParam);

  useEffect(() => {
    syncSessionCookiesIfAuthed();

    updateExportTransaction({
      phase: 'CANCELLED',
      gatewayTxnId: transaction_id || undefined,
    });
  }, [templateParam, transaction_id]);

  return (
    <div className="min-h-screen bg-linear-to-br from-amber-50 via-white to-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-115 p-8 flex flex-col items-center gap-6">

        {/* Cancel Header */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-20 h-20 rounded-full bg-amber-50 flex items-center justify-center ring-4 ring-amber-100">
            <InfoCircleIcon />
          </div>

          <h1 className="text-2xl font-bold text-gray-900 font-heading tracking-tight">
            Payment Cancelled
          </h1>

          <p className="text-sm text-gray-500 leading-relaxed max-w-[340px]">
            You cancelled the payment process. No charges have been made to your account.
          </p>

          {transaction_id && (
            <p className="text-xs text-gray-400 font-mono bg-gray-50 px-3 py-1 rounded-lg border border-gray-100">
              Ref: {transaction_id}
            </p>
          )}
        </div>

        {/* Info panel */}
        <div className="w-full bg-blue-50/60 border border-blue-100 rounded-xl p-4 text-center">
          <p className="text-xs text-blue-800 font-medium leading-relaxed">
            Your resume progress is safely saved. You can continue editing and purchase anytime when you&apos;re ready.
          </p>
        </div>

        {/* Actions */}
        <div className="w-full flex flex-col sm:flex-row gap-2.5">
          {templateSlug ? (
            <Link
              href={`/builder/${templateSlug}`}
              className="flex-1 flex items-center justify-center gap-2 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold rounded-xl py-2.5 text-sm transition-colors shadow-md"
            >
              <EditIcon />
              Back to {formatBuilderSlugLabel(templateSlug)}
            </Link>
          ) : (
            <button
              onClick={() => router.push('/dashboard/templates')}
              className="flex-1 flex items-center justify-center gap-2 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold rounded-xl py-2.5 text-sm transition-colors shadow-md"
            >
              <TemplatesIcon />
              Browse Templates
            </button>
          )}

          <button
            onClick={() => router.push('/dashboard/templates')}
            className="flex-1 flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl py-2.5 text-sm transition-colors"
          >
            <TemplatesIcon />
            Template Gallery
          </button>
        </div>

        <p className="text-[11px] text-gray-400 text-center">
          Questions? Reach us at{' '}
          <a href="mailto:support@aynemra.com" className="underline hover:text-brand-purple transition-colors">
            support@aynemra.com
          </a>
        </p>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-gray-400 text-sm">Loading…</div>
        </div>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
