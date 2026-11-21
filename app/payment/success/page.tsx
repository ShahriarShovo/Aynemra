'use client';
import React, { useEffect, useState, useCallback, Suspense, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { uploadCvPdf } from '@/lib/paymentClient';
import { getPendingPdf, clearPendingPdf } from '@/lib/pdfStorage';

// ─── Icons ────────────────────────────────────────────────────────────────────
const CheckCircleIcon = () => (
  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-500">
    <circle cx="12" cy="12" r="10" />
    <polyline points="9 12 11 14 15 10" />
  </svg>
);
const DownloadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);
const CloudDoneIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600">
    <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>
    <polyline points="9 13 12 16 16 11"/>
  </svg>
);
const EditIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9"/>
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>
  </svg>
);
const TemplatesIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/>
    <rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/>
    <rect x="3" y="14" width="7" height="7"/>
  </svg>
);
const LoadingSpinner = () => (
  <svg className="animate-spin text-brand-purple" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

type Stage = 'processing' | 'success' | 'ready_no_cached';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const cv_document_id = searchParams.get('cv_document_id') ?? '';
  const transaction_id = searchParams.get('transaction_id') ?? '';

  const [stage, setStage] = useState<Stage>('processing');
  const [statusText, setStatusText] = useState('Verifying payment and securing your CV document…');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [templateSlug, setTemplateSlug] = useState('template-3');
  const [cloudSynced, setCloudSynced] = useState(false);
  const hasProcessed = useRef(false);

  // Automatically retrieve the pending PDF, upload to backend, and trigger download
  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const runAutoWorkflow = async () => {
      const activeSlug = (typeof window !== 'undefined' ? localStorage.getItem('active_builder_slug') : null) || 'template-3';
      setTemplateSlug(activeSlug);

      try {
        setStatusText('Retrieving your formatted resume…');
        const cached = await getPendingPdf();

        if (cached && cached.blob) {
          const blob = cached.blob;
          const blobUrl = URL.createObjectURL(blob);
          setDownloadUrl(blobUrl);

          // Upload to backend Cloudinary if cv_document_id exists
          if (cv_document_id) {
            setStatusText('Securing & uploading your CV to cloud…');
            try {
              const file = new File([blob], `${activeSlug}_Resume.pdf`, { type: 'application/pdf' });
              await uploadCvPdf(Number(cv_document_id), file);
              setCloudSynced(true);
            } catch (err) {
              console.warn('[AutoUpload] Backend upload warning:', err);
              // Non-blocking: Even if cloud archiving fails, user still gets their PDF!
            }
          }

          setStatusText('All done! Your resume is ready.');
          setStage('success');

          // Trigger automatic browser download
          const a = document.createElement('a');
          a.href = blobUrl;
          a.download = `Aynemra_Resume_${activeSlug.replace('-', '_').toUpperCase()}.pdf`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);

          // Clean up cache after successful processing
          await clearPendingPdf();
        } else {
          // If no cached blob exists (e.g. user refreshed or paid on a different device)
          setStage('ready_no_cached');
        }
      } catch (err) {
        console.error('[PaymentSuccess] Error in workflow:', err);
        setStage('ready_no_cached');
      }
    };

    runAutoWorkflow();
  }, [cv_document_id]);

  const handleManualDownload = useCallback(() => {
    if (downloadUrl) {
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `Aynemra_Resume_${templateSlug.replace('-', '_').toUpperCase()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  }, [downloadUrl, templateSlug]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/60 via-slate-50 to-purple-50/40 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl border border-gray-100/80 w-full max-w-[500px] p-8 flex flex-col items-center gap-6">

        {/* ── Processing State ──────────────────────────────────────────────── */}
        {stage === 'processing' && (
          <div className="flex flex-col items-center justify-center py-10 gap-5 text-center">
            <div className="w-16 h-16 rounded-full bg-purple-50 flex items-center justify-center ring-4 ring-purple-100">
              <LoadingSpinner />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-xl font-bold text-gray-900 font-heading">
                Finalizing Your Purchase
              </h2>
              <p className="text-sm text-gray-500 max-w-[340px]">
                {statusText}
              </p>
            </div>
            {transaction_id && (
              <span className="text-xs text-gray-400 font-mono bg-gray-50 border border-gray-100 px-3 py-1 rounded-full">
                Txn: {transaction_id}
              </span>
            )}
          </div>
        )}

        {/* ── Success State: Auto-generated & Uploaded ──────────────────────── */}
        {stage === 'success' && (
          <>
            {/* Celebration Icon */}
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center ring-8 ring-emerald-50/60 animate-in zoom-in-75 duration-300">
                <CheckCircleIcon />
              </div>
              <h1 className="text-2xl font-black text-gray-900 font-heading tracking-tight mt-1">
                Payment & CV Ready!
              </h1>
              <p className="text-sm text-gray-500 leading-relaxed max-w-[380px]">
                Your payment was verified and your high-resolution watermark-free PDF has been generated and archived.
              </p>
            </div>

            {/* Info Badges */}
            <div className="w-full bg-gradient-to-r from-emerald-50/60 to-purple-50/40 border border-emerald-100 rounded-2xl p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-gray-500 uppercase tracking-wider">Status</span>
                <span className="font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full">
                  Verified & Paid
                </span>
              </div>
              {transaction_id && (
                <div className="flex items-center justify-between text-xs border-t border-emerald-100/60 pt-2">
                  <span className="font-semibold text-gray-500 uppercase tracking-wider">Transaction ID</span>
                  <span className="font-mono text-gray-700 truncate max-w-[200px]" title={transaction_id}>
                    {transaction_id}
                  </span>
                </div>
              )}
              {cloudSynced && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-800 border-t border-emerald-100/60 pt-2 font-medium">
                  <CloudDoneIcon />
                  <span>Archived to Cloudinary Cloud</span>
                </div>
              )}
            </div>

            {/* Primary Action: Re-download anytime */}
            <div className="w-full flex flex-col gap-3">
              <button
                onClick={handleManualDownload}
                className="w-full flex items-center justify-center gap-2.5 bg-brand-green hover:bg-brand-green-hover text-white font-bold rounded-2xl py-3.5 text-sm transition-all shadow-md hover:shadow-lg active:scale-[0.99]"
              >
                <DownloadIcon />
                <span>Download Resume (PDF)</span>
              </button>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <Link
                  href={`/builder/${templateSlug}`}
                  className="flex-1 flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl py-2.5 text-xs transition-colors"
                >
                  <EditIcon />
                  <span>Continue Editing</span>
                </Link>
                <Link
                  href="/dashboard/templates"
                  className="flex-1 flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl py-2.5 text-xs transition-colors"
                >
                  <TemplatesIcon />
                  <span>Template Gallery</span>
                </Link>
              </div>
            </div>
          </>
        )}

        {/* ── Fallback State: No cached blob (open in builder) ───────────────── */}
        {stage === 'ready_no_cached' && (
          <>
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center ring-8 ring-emerald-50/60">
                <CheckCircleIcon />
              </div>
              <h1 className="text-2xl font-black text-gray-900 font-heading tracking-tight">
                Payment Confirmed!
              </h1>
              <p className="text-sm text-gray-500 leading-relaxed max-w-[360px]">
                Your transaction was verified. Return to the editor to preview or download your unlocked resume anytime.
              </p>
              {transaction_id && (
                <p className="text-xs text-gray-400 font-mono bg-gray-50 border border-gray-100 px-3 py-1 rounded-full">
                  Txn: {transaction_id}
                </p>
              )}
            </div>

            <div className="w-full flex flex-col gap-2.5 pt-2">
              <Link
                href={`/builder/${templateSlug}`}
                className="w-full flex items-center justify-center gap-2.5 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold rounded-2xl py-3.5 text-sm transition-all shadow-md hover:shadow-lg"
              >
                <EditIcon />
                <span>Open in Resume Builder</span>
              </Link>
              <Link
                href="/dashboard/templates"
                className="w-full flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl py-2.5 text-xs transition-colors"
              >
                <TemplatesIcon />
                <span>Go to Template Gallery</span>
              </Link>
            </div>
          </>
        )}

        {/* Footer info */}
        <p className="text-[11px] text-gray-400 text-center leading-relaxed">
          Need assistance with your purchase? Reach us at <a href="mailto:support@aynemra.com" className="underline hover:text-brand-purple transition-colors">support@aynemra.com</a>
        </p>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-gray-400 text-sm">Loading your confirmation…</div>
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
