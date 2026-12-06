'use client';
import React, { useEffect, useState, useCallback, Suspense, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { syncSessionCookiesIfAuthed, refreshAccessToken } from '@/lib/apiClient';
import {
  uploadCvPdf,
  fetchMyCvDocuments,
  fetchMyCvDownloadUrl,
  detectActiveBuilderSlug,
  hasSavedDataForSlug,
  formatBuilderSlugLabel,
  updateExportTransaction,
  triggerPdfDownload,
  type MyCvDocument,
} from '@/lib/paymentClient';
import { getPendingPdf, savePendingPdf } from '@/lib/pdfStorage';

// Fallback renderers in case IndexedDB/sessionStorage cache was unavailable
import ResumeCanvasT1 from '@/app/builder/template-1/components/ResumeCanvasT1';
import { defaultT1Data, defaultT1DesignSettings } from '@/app/builder/template-1/defaults';
import { generateT1PdfBlob } from '@/app/builder/template-1/pdfExport';
import { T1ResumeData, T1DesignSettings } from '@/app/builder/template-1/types';

import ResumeCanvasT2 from '@/app/builder/template-2/components/ResumeCanvasT2';
import { defaultT2Data, defaultT2DesignSettings } from '@/app/builder/template-2/defaults';
import { generateT2PdfBlob } from '@/app/builder/template-2/components/pdfExport';
import { T2ResumeData, T2DesignSettings } from '@/app/builder/template-2/types';

import ResumeCanvas from '@/app/builder/template-3/components/ResumeCanvas';
import {
  defaultResumeData as defaultT3Data,
  defaultSections as defaultT3Sections,
  defaultDesignSettings as defaultT3DesignSettings,
} from '@/app/builder/template-3/defaults';
import { preparePagedResume } from '@/app/builder/template-3/preparePagedResume';
import { waitForLayout } from '@/app/builder/template-3/waitForLayout';
import { ResumeData, Section, DesignSettings } from '@/app/builder/template-3/types';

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
    <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
    <polyline points="9 13 12 16 16 11" />
  </svg>
);
const EditIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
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
const LoadingSpinner = () => (
  <svg className="animate-spin text-brand-purple" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

const TEMPLATE_NAME_TO_SLUG: Record<string, string> = {
  'Executive Pro': 'template-1',
  'Classic Pro': 'template-2',
  'Modern ATS': 'template-3',
};

type Stage = 'processing' | 'success' | 'ready_no_cached';
type CloudStatus = 'idle' | 'uploading' | 'synced' | 'error';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();

  const cv_document_id = searchParams.get('cv_document_id') ?? '';
  const transaction_id = searchParams.get('transaction_id') ?? '';
  const urlTemplate = searchParams.get('template');
  const statusParam = searchParams.get('status') ?? '';
  const dlStarted = searchParams.get('dl_started') === '1';
  const isFreeExport = statusParam === 'free';

  const [stage, setStage] = useState<Stage>('processing');
  const [cloudStatus, setCloudStatus] = useState<CloudStatus>('idle');
  const [statusText, setStatusText] = useState('Preparing your PDF download…');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [serverDownloadUrl, setServerDownloadUrl] = useState<string | null>(null);
  const [templateSlug, setTemplateSlug] = useState<string | null>(null);
  const [hasClientAuth, setHasClientAuth] = useState<boolean>(true);
  const [cachedBlob, setCachedBlob] = useState<Blob | null>(null);

  // Offscreen fallback state when IndexedDB cache is empty
  const [fallbackSlug, setFallbackSlug] = useState<'template-1' | 'template-2' | 'template-3' | null>(null);
  const [t1Payload, setT1Payload] = useState<{ data: T1ResumeData; design: T1DesignSettings } | null>(null);
  const [t2Payload, setT2Payload] = useState<{ data: T2ResumeData; design: T2DesignSettings } | null>(null);
  const [t3Payload, setT3Payload] = useState<{ data: ResumeData; sections: Section[]; design: DesignSettings } | null>(null);

  // ★ FIX: boolean ref এর বদলে key-based ref — প্রতিটা আলাদা transaction/cv_document_id/mode
  // এর জন্য workflow আবার fresh-ভাবে চলবে, আগের template-এর ভূত থেকে যাবে না।
  const processedKeyRef = useRef<string | null>(null);
  const hasRunFallback = useRef(false);
  const createdBlobUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (createdBlobUrlRef.current) {
        URL.revokeObjectURL(createdBlobUrlRef.current);
      }
    };
  }, []);

  const syncCloudArchive = useCallback(async (blob: Blob, resolvedSlug: string) => {
    const docIdNum = Number(cv_document_id);
    if (isFreeExport || !cv_document_id || !Number.isFinite(docIdNum) || docIdNum <= 0) {
      updateExportTransaction({ phase: 'COMMITTED' });
      return;
    }

    const uploadKey = `uploaded_cv_${docIdNum}`;
    if (typeof window !== 'undefined' && sessionStorage.getItem(uploadKey) === '1') {
      setCloudStatus('synced');
      updateExportTransaction({ phase: 'COMMITTED', cvDocumentId: docIdNum });
      return;
    }

    setCloudStatus('uploading');
    updateExportTransaction({ phase: 'UPLOADING', cvDocumentId: docIdNum });
    try {
      const file = new File([blob], `${resolvedSlug}_Resume.pdf`, { type: 'application/pdf' });
      await uploadCvPdf(docIdNum, file);
      setCloudStatus('synced');
      if (typeof window !== 'undefined') {
        sessionStorage.setItem(uploadKey, '1');
      }
      updateExportTransaction({ phase: 'COMMITTED', cvDocumentId: docIdNum });
    } catch (err) {
      console.warn('[AutoUpload] Backend upload warning:', err);
      setCloudStatus('error');
    }
  }, [cv_document_id, isFreeExport]);

  const finalizeWithBlob = useCallback(async (blob: Blob, resolvedSlug: string) => {
    const filename = `Aynemra_Resume_${resolvedSlug.replace('-', '_').toUpperCase()}.pdf`;
    if (createdBlobUrlRef.current) {
      URL.revokeObjectURL(createdBlobUrlRef.current);
    }
    const blobUrl = URL.createObjectURL(blob);
    createdBlobUrlRef.current = blobUrl;

    setCachedBlob(blob);
    setDownloadUrl(blobUrl);
    setTemplateSlug(resolvedSlug);
    setStage('success');
    setStatusText('Your resume PDF download has started automatically.');

    // Auto-download once per payment/free-export transaction
    const dlKey = transaction_id
      ? `auto_dl_${transaction_id}`
      : `auto_dl_${cv_document_id || resolvedSlug}`;
    const alreadyAutoDownloaded =
      dlStarted ||
      (typeof window !== 'undefined' && sessionStorage.getItem(dlKey) === '1');

    if (typeof window !== 'undefined') {
      sessionStorage.setItem(dlKey, '1');
    }

    if (!alreadyAutoDownloaded) {
      triggerPdfDownload(blobUrl, filename);
    }

    await syncCloudArchive(blob, resolvedSlug);
  }, [cv_document_id, transaction_id, dlStarted, syncCloudArchive]);

  // ── Transactional Commit Workflow ──────────────────────
  useEffect(() => {
    // ★ FIX: boolean এর বদলে এই key দিয়ে ডিডুপ করো — transaction_id/cv_document_id/mode
    // বদলালেই আবার চলবে (back button / নতুন payment সব এখানে ধরা পড়বে)
    const key = `${transaction_id}|${cv_document_id}|${isFreeExport}`;
    if (processedKeyRef.current === key) return;
    processedKeyRef.current = key;

    // ★ নতুন transaction-এর জন্য আগের resolve করা state রিসেট করো
    setStage('processing');
    setStatusText('Retrieving your formatted resume…');
    setTemplateSlug(null);
    setDownloadUrl(null);
    setServerDownloadUrl(null);
    setCachedBlob(null);
    setCloudStatus('idle');
    setFallbackSlug(null);
    hasRunFallback.current = false;

    const runCommitWorkflow = async () => {
      try {
        // ★ FIX: cookie sync fail করলে refresh token দিয়েও একবার চেষ্টা করো —
        // তাহলেই aamarPay round-trip-এ access token expire হলেও false-logout হবে না
        let authed = syncSessionCookiesIfAuthed();
        if (!authed) {
          const refreshed = await refreshAccessToken();
          authed = Boolean(refreshed);
        }
        setHasClientAuth(authed);

        setStatusText('Retrieving your formatted resume…');

        // ==========================================
        // PAID EXPORT FLOW
        // ==========================================
        const docIdNum = Number(cv_document_id);

        if (!isFreeExport) {
          if (!authed) {
            throw new Error(
              'Please sign in again to download your purchased resume.'
            );
          }

          if (!Number.isFinite(docIdNum) || docIdNum <= 0) {
            throw new Error('Invalid CV document ID.');
          }
          setStatusText('Verifying your payment and preparing PDF…');

          let myDoc: MyCvDocument | undefined = undefined;

          // Retry document lookup (max 3 attempts)
          for (let attempt = 1; attempt <= 3; attempt++) {
            const { results } = await fetchMyCvDocuments();

            myDoc = results?.find(
              (d: MyCvDocument) => Number(d.id) === docIdNum
            );

            if (myDoc) break;

            if (attempt < 3) {
              await new Promise((resolve) =>
                setTimeout(resolve, 1500)
              );
            }
          }

          if (!myDoc) {
            throw new Error(
              'Your CV document was not found. Please try again.'
            );
          }

          // Resolve template slug
          const resolvedSlug =
            TEMPLATE_NAME_TO_SLUG[myDoc.template_name];

          if (!resolvedSlug) {
            throw new Error(
              `Unknown template: ${myDoc.template_name}`
            );
          }

          setTemplateSlug(resolvedSlug);

          updateExportTransaction({
            templateSlug: resolvedSlug,
            phase: 'VERIFYING',
            gatewayTxnId: transaction_id || undefined,
            cvDocumentId: docIdNum,
          });

          // ★ FIX: status string guess (readyDoc.status === 'completed') বাদ —
          // সরাসরি download endpoint-কেই সত্য ধরা হচ্ছে: 404 মানে এখনো ready না,
          // সফল হলেই signed URL পাওয়া যাবে। backend-এর internal status value যাই হোক,
          // এটা কখনো ভাঙবে না।
          setStatusText('Your PDF is ready. Starting download…');

          let signedUrl: string | undefined;
          for (let attempt = 1; attempt <= 6; attempt++) {
            try {
              const res = await fetchMyCvDownloadUrl(docIdNum);
              signedUrl = res?.download_url || res?.url;
              if (signedUrl) break;
            } catch {
              // এখনো ready হয়নি (404) — নিচে retry হবে
            }

            if (attempt < 6) {
              setStatusText('Your PDF is being prepared. Please wait…');
              await new Promise((resolve) => setTimeout(resolve, 2000));
            }
          }

          if (!signedUrl) {
            throw new Error(
              'Your PDF is still processing. Please try again shortly.'
            );
          }

          setServerDownloadUrl(signedUrl);
          setCloudStatus('synced');
          setStage('success');

          updateExportTransaction({
            phase: 'COMMITTED',
            cvDocumentId: docIdNum,
          });

          const dlKey = transaction_id
            ? `auto_dl_${transaction_id}`
            : `auto_dl_${docIdNum}`;

          const alreadyDownloaded =
            dlStarted ||
            sessionStorage.getItem(dlKey) === '1';

          if (!alreadyDownloaded) {
            triggerPdfDownload(
              signedUrl,
              `Aynemra_Resume_${resolvedSlug
                .replace('-', '_')
                .toUpperCase()}.pdf`
            );

            sessionStorage.setItem(dlKey, '1');
          }

          return;
        }

        // ==========================================
        // FREE EXPORT FLOW
        // Keep existing local PDF recovery
        // ==========================================

        const earlySlug = detectActiveBuilderSlug(urlTemplate);

        const cached = await getPendingPdf(
          earlySlug || undefined
        );

        const detectedSlug = detectActiveBuilderSlug(
          urlTemplate,
          cached?.templateSlug
        );

        if (detectedSlug) {
          setTemplateSlug(detectedSlug);

          updateExportTransaction({
            templateSlug: detectedSlug,
            phase: 'VERIFYING',
            gatewayTxnId: transaction_id || undefined,
          });
        }

        if (cached?.blob && cached.blob.size > 0) {
          await finalizeWithBlob(
            cached.blob,
            detectedSlug || cached.templateSlug || 'template-1'
          );
          return;
        }

        if (
          detectedSlug &&
          hasSavedDataForSlug(detectedSlug)
        ) {
          setStatusText('Generating your PDF from your saved edits…');

          if (detectedSlug === 'template-1') {
            let d = defaultT1Data;
            let ds = defaultT1DesignSettings;

            try {
              d = JSON.parse(
                localStorage.getItem('t1-resume-data') || ''
              );
            } catch { }

            try {
              const raw = localStorage.getItem('t1-design-settings');
              if (raw) ds = JSON.parse(raw);
            } catch { }

            setT1Payload({ data: d, design: ds });
            setFallbackSlug('template-1');
            return;
          }

          if (detectedSlug === 'template-2') {
            let d = defaultT2Data;
            let ds = defaultT2DesignSettings;

            try {
              d = JSON.parse(
                localStorage.getItem('t2-resume-data') || ''
              );
            } catch { }

            try {
              const raw = localStorage.getItem('t2-design-settings');
              if (raw) ds = JSON.parse(raw);
            } catch { }

            setT2Payload({ data: d, design: ds });
            setFallbackSlug('template-2');
            return;
          }

          if (detectedSlug === 'template-3') {
            let d = defaultT3Data;
            let sec = defaultT3Sections;
            let ds = defaultT3DesignSettings;

            try {
              d = JSON.parse(
                localStorage.getItem('t3-resume-data') || ''
              );
            } catch { }

            try {
              const rawS = localStorage.getItem('t3-sections');
              if (rawS) sec = JSON.parse(rawS);
            } catch { }

            try {
              const rawDs = localStorage.getItem('t3-design-settings');
              if (rawDs) ds = JSON.parse(rawDs);
            } catch { }

            setT3Payload({
              data: d,
              sections: sec,
              design: ds,
            });

            setFallbackSlug('template-3');
            return;
          }
        }

        setStage('ready_no_cached');

      } catch (err) {
        console.error(
          '[PaymentSuccess] Error in commit workflow:',
          err
        );

        setStatusText(
          err instanceof Error
            ? err.message
            : 'Unable to prepare your PDF.'
        );

        setStage('ready_no_cached');
      }
    };

    runCommitWorkflow();
  }, [urlTemplate, cv_document_id, transaction_id, isFreeExport, finalizeWithBlob]);

  // Tier 2 offscreen generation once canvas mounts
  useEffect(() => {
    if (!fallbackSlug || hasRunFallback.current) return;
    hasRunFallback.current = true;

    const generateFromFallback = async () => {
      try {
        await document.fonts.ready;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await new Promise((r) => setTimeout(r, 300));

        let blob: Blob | null = null;

        if (fallbackSlug === 'template-1') {
          const el = document.querySelector('#success-t1-source .t1-canvas-container') as HTMLElement | null;
          if (el) blob = await generateT1PdfBlob(el, false);
        } else if (fallbackSlug === 'template-2') {
          const el = document.querySelector('#success-t2-source .t2-canvas-container') as HTMLElement | null;
          if (el) blob = await generateT2PdfBlob(el);
        } else if (fallbackSlug === 'template-3') {
          const shared = document.querySelector('#success-t3-source .canvas-container') as HTMLElement | null;
          if (shared) {
            await waitForLayout(shared);
            const { pageCount, preparedHtml } = preparePagedResume(shared);
            const response = await fetch('/api/export', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ preparedHtml, pageCount, showBranding: false, format: 'pdf' }),
            });
            if (response.ok) blob = await response.blob();
          }
        }

        if (blob && blob.size > 0) {
          await savePendingPdf(blob, fallbackSlug, transaction_id || undefined);
          await finalizeWithBlob(blob, fallbackSlug);
        } else {
          setStage('ready_no_cached');
        }
      } catch (err) {
        console.error('[PaymentSuccess] Fallback PDF generation failed:', err);
        setStage('ready_no_cached');
      }
    };

    generateFromFallback();
  }, [fallbackSlug, transaction_id, finalizeWithBlob]);

  const handleManualDownload = useCallback(() => {
    const slug = templateSlug || 'resume';
    const filename = `Aynemra_Resume_${slug.replace('-', '_').toUpperCase()}.pdf`;

    if (cachedBlob) {
      triggerPdfDownload(cachedBlob, filename);
      return;
    }
    if (downloadUrl) {
      triggerPdfDownload(downloadUrl, filename);
      return;
    }
    if (serverDownloadUrl) {
      triggerPdfDownload(serverDownloadUrl, filename);
    }
  }, [cachedBlob, downloadUrl, serverDownloadUrl, templateSlug]);

  const handleRetryCloudUpload = useCallback(() => {
    if (cachedBlob && templateSlug) {
      syncCloudArchive(cachedBlob, templateSlug);
    }
  }, [cachedBlob, templateSlug, syncCloudArchive]);

  const hasActiveDownload = Boolean(downloadUrl || serverDownloadUrl);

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
                {isFreeExport ? 'Preparing Your Free PDF' : 'Finalizing Your Purchase'}
              </h2>
              <p className="text-sm text-gray-500 max-w-[340px]">
                {statusText}
              </p>
            </div>
            {transaction_id && !isFreeExport && (
              <span className="text-xs text-gray-400 font-mono bg-gray-50 border border-gray-100 px-3 py-1 rounded-full">
                Txn: {transaction_id}
              </span>
            )}
          </div>
        )}

        {/* ── Success State: Downloaded & Cloud Synced ──────────────────────── */}
        {stage === 'success' && (
          <>
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center ring-8 ring-emerald-50/60 animate-in zoom-in-75 duration-300">
                <CheckCircleIcon />
              </div>
              <h1 className="text-2xl font-black text-gray-900 font-heading tracking-tight mt-1">
                {isFreeExport ? 'Your Resume PDF is Ready!' : 'Payment Successful!'}
              </h1>
              <p className="text-sm text-gray-500 leading-relaxed max-w-[380px]">
                {isFreeExport
                  ? 'Your watermark-free resume PDF download has started automatically.'
                  : 'Your payment is verified. Your PDF download has started automatically.'}
              </p>
            </div>

            <div className="w-full bg-gradient-to-r from-emerald-50/60 to-purple-50/40 border border-emerald-100 rounded-2xl p-4 flex flex-col gap-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-gray-500 uppercase tracking-wider">Status</span>
                <span className="font-bold text-emerald-700 bg-emerald-100/80 px-2.5 py-0.5 rounded-full">
                  {isFreeExport ? 'Free Export • Unlocked' : 'Verified & Paid'}
                </span>
              </div>
              {templateSlug && (
                <div className="flex items-center justify-between text-xs border-t border-emerald-100/60 pt-2">
                  <span className="font-semibold text-gray-500 uppercase tracking-wider">Template</span>
                  <span className="font-semibold text-gray-700">
                    {formatBuilderSlugLabel(templateSlug)}
                  </span>
                </div>
              )}
              {transaction_id && !isFreeExport && (
                <div className="flex items-center justify-between text-xs border-t border-emerald-100/60 pt-2">
                  <span className="font-semibold text-gray-500 uppercase tracking-wider">Transaction ID</span>
                  <span className="font-mono text-gray-700 truncate max-w-[200px]" title={transaction_id}>
                    {transaction_id}
                  </span>
                </div>
              )}
              {cloudStatus === 'uploading' && (
                <div className="flex items-center gap-2 text-xs text-purple-700 border-t border-emerald-100/60 pt-2 font-medium">
                  <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
                  <span>Syncing PDF backup to Cloud…</span>
                </div>
              )}
              {cloudStatus === 'synced' && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-800 border-t border-emerald-100/60 pt-2 font-medium">
                  <CloudDoneIcon />
                  <span>Archived to Cloudinary Cloud</span>
                </div>
              )}
              {cloudStatus === 'error' && cachedBlob && (
                <div className="flex items-center justify-between gap-2 text-xs text-amber-800 border-t border-emerald-100/60 pt-2">
                  <span>Cloud backup pending</span>
                  <button
                    type="button"
                    onClick={handleRetryCloudUpload}
                    className="font-bold underline hover:text-amber-950 cursor-pointer"
                  >
                    Retry Sync
                  </button>
                </div>
              )}
            </div>

            <div className="w-full flex flex-col gap-3">
              <button
                type="button"
                onClick={handleManualDownload}
                disabled={!hasActiveDownload}
                className="w-full flex items-center justify-center gap-2.5 bg-brand-green hover:bg-brand-green-hover text-white font-bold rounded-2xl py-3.5 text-sm transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                <DownloadIcon />
                <span>Download Resume (PDF)</span>
              </button>
              <p className="text-[11px] text-gray-400 text-center -mt-1">
                If your download didn&apos;t start automatically, click the button above.
              </p>

              <div className="flex flex-col sm:flex-row gap-2.5">
                {templateSlug && hasClientAuth && (
                  <Link
                    href={`/builder/${templateSlug}`}
                    onClick={() => syncSessionCookiesIfAuthed()}
                    className="flex-1 flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl py-2.5 text-xs transition-colors"
                  >
                    <EditIcon />
                    <span>Back to {formatBuilderSlugLabel(templateSlug)}</span>
                  </Link>
                )}
                <Link
                  href={hasClientAuth ? '/dashboard/templates' : '/login'}
                  onClick={() => syncSessionCookiesIfAuthed()}
                  className="flex-1 flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl py-2.5 text-xs transition-colors"
                >
                  <TemplatesIcon />
                  <span>{hasClientAuth ? 'Template Gallery' : 'Sign In'}</span>
                </Link>
              </div>
            </div>
          </>
        )}

        {/* ── Fallback State: Missing local cache & no server file yet ──────── */}
        {stage === 'ready_no_cached' && (
          <>
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center ring-8 ring-emerald-50/60">
                <CheckCircleIcon />
              </div>
              <h1 className="text-2xl font-black text-gray-900 font-heading tracking-tight">
                {isFreeExport ? 'Export Confirmed!' : 'Payment Confirmed!'}
              </h1>
              <p className="text-sm text-gray-500 leading-relaxed max-w-[360px]">
                {!hasClientAuth
                  ? 'Your payment was verified. Sign in on this domain to restore your session and download your resume.'
                  : templateSlug
                    ? 'Your transaction was verified. Open your modified resume below to automatically download your PDF.'
                    : 'Your transaction was verified. Visit the template gallery or return to your builder tab to download your resume.'}
              </p>
              {transaction_id && !isFreeExport && (
                <p className="text-xs text-gray-400 font-mono bg-gray-50 border border-gray-100 px-3 py-1 rounded-full">
                  Txn: {transaction_id}
                </p>
              )}
            </div>

            <div className="w-full flex flex-col gap-2.5 pt-2">
              {!hasClientAuth ? (
                <Link
                  href={`/login?next=${encodeURIComponent(templateSlug ? `/builder/${templateSlug}?auto_download=1` : '/dashboard/templates')}`}
                  className="w-full flex items-center justify-center gap-2.5 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold rounded-2xl py-3.5 text-sm transition-all shadow-md hover:shadow-lg"
                >
                  <DownloadIcon />
                  <span>Sign In to Download Resume</span>
                </Link>
              ) : templateSlug ? (
                <Link
                  href={`/builder/${templateSlug}?auto_download=1`}
                  onClick={() => syncSessionCookiesIfAuthed()}
                  className="w-full flex items-center justify-center gap-2.5 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold rounded-2xl py-3.5 text-sm transition-all shadow-md hover:shadow-lg"
                >
                  <DownloadIcon />
                  <span>Download from {formatBuilderSlugLabel(templateSlug)}</span>
                </Link>
              ) : (
                <Link
                  href="/dashboard/templates"
                  onClick={() => syncSessionCookiesIfAuthed()}
                  className="w-full flex items-center justify-center gap-2.5 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold rounded-2xl py-3.5 text-sm transition-all shadow-md hover:shadow-lg"
                >
                  <TemplatesIcon />
                  <span>Go to Template Gallery</span>
                </Link>
              )}

              {hasClientAuth && templateSlug && (
                <Link
                  href="/dashboard/templates"
                  onClick={() => syncSessionCookiesIfAuthed()}
                  className="w-full flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl py-2.5 text-xs transition-colors"
                >
                  <TemplatesIcon />
                  <span>Go to Template Gallery</span>
                </Link>
              )}
            </div>
          </>
        )}

        {/* Footer info */}
        <p className="text-[11px] text-gray-400 text-center leading-relaxed">
          Need assistance with your purchase? Reach us at <a href="mailto:support@aynemra.com" className="underline hover:text-brand-purple transition-colors">support@aynemra.com</a>
        </p>
      </div>

      {/* Offscreen Fallback Export Canvases (Tier 2 when local cache wasn't in IndexedDB) */}
      {fallbackSlug === 'template-1' && t1Payload && (
        <div style={{ position: 'fixed', top: -99999, left: -99999, width: 794, pointerEvents: 'none', zIndex: -1 }}>
          <div id="success-t1-source">
            <ResumeCanvasT1 data={t1Payload.data} onChange={() => { }} designSettings={t1Payload.design} isPreviewMode={true} />
          </div>
        </div>
      )}
      {fallbackSlug === 'template-2' && t2Payload && (
        <div style={{ position: 'fixed', top: -99999, left: -99999, width: 794, pointerEvents: 'none', zIndex: -1 }}>
          <div id="success-t2-source">
            <ResumeCanvasT2 data={t2Payload.data} onChange={() => { }} designSettings={t2Payload.design} isPreviewMode={true} />
          </div>
        </div>
      )}
      {fallbackSlug === 'template-3' && t3Payload && (
        <div style={{ position: 'fixed', top: -99999, left: -99999, width: 794, pointerEvents: 'none', zIndex: -1 }}>
          <div id="success-t3-source">
            <ResumeCanvas
              data={t3Payload.data}
              sectionOrder={t3Payload.sections.map((s) => s.id)}
              activeSection={null}
              onSectionClick={() => { }}
              onChange={() => { }}
              onSectionsChange={() => { }}
              designSettings={t3Payload.design}
              isPreviewMode={true}
              isAtsMode={true}
              hideBranding={true}
            />
          </div>
        </div>
      )}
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