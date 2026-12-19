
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
const XCircleIcon = () => (
  <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-red-500">
    <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
  </svg>
);

const RefreshIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />
  </svg>
);

const HomeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

function PaymentFailContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const transaction_id = searchParams.get('transaction_id') ?? '';
  const error = searchParams.get('error') ?? 'Your payment could not be processed.';
  const templateParam = searchParams.get('template');

  // Derive template slug directly from URL instead of using state.
  const templateSlug = detectActiveBuilderSlug(templateParam);

  useEffect(() => {
    syncSessionCookiesIfAuthed();

    updateExportTransaction({
      phase: 'FAILED',
      gatewayTxnId: transaction_id || undefined,
    });
  }, [templateParam, transaction_id]);

  return (
    <div className="min-h-screen bg-linear-to-br from-red-50 via-white to-gray-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-gray-100 w-full max-w-115 p-8 flex flex-col items-center gap-6">

        {/* Error Header */}
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center ring-4 ring-red-100">
            <XCircleIcon />
          </div>

          <h1 className="text-2xl font-bold text-gray-900 font-heading tracking-tight">
            Payment Failed
          </h1>

          <p className="text-sm text-gray-500 leading-relaxed max-w-[340px]">
            {error}
          </p>

          {transaction_id && (
            <p className="text-xs text-gray-400 font-mono bg-gray-50 px-3 py-1 rounded-lg border border-gray-100">
              Ref: {transaction_id}
            </p>
          )}
        </div>

        {/* Help text */}
        <div className="w-full bg-amber-50/60 border border-amber-100 rounded-xl p-4 text-center">
          <p className="text-xs text-amber-800 font-medium leading-relaxed">
            Your account has not been charged. Your resume edits are still saved — return to your builder to try again.
          </p>
        </div>

        {/* Actions */}
        <div className="w-full flex flex-col sm:flex-row gap-2.5">
          {templateSlug ? (
            <Link
              href={`/builder/${templateSlug}`}
              className="flex-1 flex items-center justify-center gap-2 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold rounded-xl py-2.5 text-sm transition-colors shadow-md"
            >
              <RefreshIcon />
              Back to {formatBuilderSlugLabel(templateSlug)}
            </Link>
          ) : (
            <button
              onClick={() => router.push('/dashboard/templates')}
              className="flex-1 flex items-center justify-center gap-2 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold rounded-xl py-2.5 text-sm transition-colors shadow-md"
            >
              <RefreshIcon />
              Try Again
            </button>
          )}

          <button
            onClick={() => router.push('/dashboard/templates')}
            className="flex-1 flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl py-2.5 text-sm transition-colors"
          >
            <HomeIcon />
            Back to Templates
          </button>
        </div>

        <p className="text-[11px] text-gray-400 text-center">
          Need help? Contact us at{' '}
          <a href="mailto:support@aynemra.com" className="underline hover:text-brand-purple transition-colors">
            support@aynemra.com
          </a>
        </p>
      </div>
    </div>
  );
}

export default function PaymentFailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div className="text-gray-400 text-sm">Loading…</div></div>}>
      <PaymentFailContent />
    </Suspense>
  );
}
