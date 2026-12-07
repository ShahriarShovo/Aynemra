'use client';
import React, { useEffect, useState, useCallback, Suspense, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { fetchClient, syncSessionCookiesIfAuthed, refreshAccessToken } from '@/lib/apiClient';
import {
  uploadCvPdf,
  fetchMyCvDocuments,
  fetchMyCvDownloadUrl,
  detectActiveBuilderSlug,
  hasSavedDataForSlug,
  formatBuilderSlugLabel,
  updateExportTransaction,
  triggerPdfDownload,
  downloadRemotePdf,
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
const AlertIcon = () => (
  <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-500">
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

interface ApiTemplateHomeItem {
  id: number;
  template: number;
  template_name: string;
}

const TEMPLATE_NAME_ALIASES: Record<string, string> = {
  'enhanced': 'template-1',
  'executive': 'template-1',
  'executive pro': 'template-1',
  'minimalist': 'template-2',
  'classic': 'template-2',
  'classic pro': 'template-2',
  'ats ready': 'template-3',
  'ats-ready': 'template-3',
  'ats': 'template-3',
  'ats pro': 'template-3',
};

async function resolveBuilderSlugForDocument(
  docTemplateName: string | undefined,
  fallbackCandidates: Array<string | null | undefined>
): Promise<string | null> {
  const normalized = (docTemplateName || '').trim().toLowerCase();
  if (normalized && TEMPLATE_NAME_ALIASES[normalized]) {
    return TEMPLATE_NAME_ALIASES[normalized];
  }

  if (normalized) {
    try {
      const items = await fetchClient<ApiTemplateHomeItem[]>('product/home/cv-templates/', {}, false, false);
      if (Array.isArray(items) && items.length > 0) {
        const sorted = [...items].sort((a, b) => a.id - b.id);
        const idx = sorted.findIndex((t) => (t.template_name || '').trim().toLowerCase() === normalized);
        if (idx === 0) return 'template-1';
        if (idx === 1) return 'template-2';
        if (idx >= 2) return 'template-3';
      }
    } catch {
      // Ignore catalog fetch failures and fall back to client storage detection
    }
  }

  return detectActiveBuilderSlug(fallbackCandidates[0], fallbackCandidates[1]);
}

type Stage = 'processing' | 'success' | 'upload_error' | 'ready_no_cached';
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
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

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

  const syncCloudArchive = useCallback(async (blob: Blob, resolvedSlug: string): Promise<boolean> => {
    const docIdNum = Number(cv_document_id);
    if (isFreeExport || !cv_document_id || !Number.isFinite(docIdNum) || docIdNum <= 0) {
      updateExportTransaction({ phase: 'COMMITTED' });
      return true;
    }

    const uploadKey = `uploaded_cv_${docIdNum}`;
    if (typeof window !== 'undefined' && sessionStorage.getItem(uploadKey) === '1') {
      setCloudStatus('synced');
      updateExportTransaction({ phase: 'COMMITTED', cvDocumentId: docIdNum });
      return true;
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
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to upload PDF to Cloud archive.';
      console.warn('[AutoUpload] Backend upload error:', err);
      setCloudStatus('error');
      setErrorDetail(msg);
      updateExportTransaction({ phase: 'FAILED', cvDocumentId: docIdNum });
      return false;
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

    const docIdNum = Number(cv_document_id);
    const requiresCloudCommit = !isFreeExport && Number.isFinite(docIdNum) && docIdNum > 0;

    if (requiresCloudCommit) {
      setStatusText('Uploading & verifying your PDF in Cloudinary…');
      const uploaded = await syncCloudArchive(blob, resolvedSlug);
      if (!uploaded) {
        setStage('upload_error');
        return;
      }

      // Best-effort signed URL lookup so reload/re-download links stay backed by Cloud
      fetchMyCvDownloadUrl(docIdNum)
        .then((res) => {
          const url = res?.download_url || res?.url;
          if (url) setServerDownloadUrl(url);
        })
        .catch(() => { /* ignore optional signed url prefetch */ });
    }

    setErrorDetail(null);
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
  }, [cv_document_id, transaction_id, dlStarted, isFreeExport, syncCloudArchive]);

  const finalizeWithServerUrl = useCallback(async (signedUrl: string, resolvedSlug: string, docIdNum: number) => {
    const filename = `Aynemra_Resume_${resolvedSlug.replace('-', '_').toUpperCase()}.pdf`;
    setServerDownloadUrl(signedUrl);
    setTemplateSlug(resolvedSlug);
    setCloudStatus('synced');
    setStage('success');
    setStatusText('Your resume PDF download has started automatically.');

    updateExportTransaction({
      templateSlug: resolvedSlug,
      phase: 'COMMITTED',
      cvDocumentId: docIdNum,
    });

    const dlKey = transaction_id ? `auto_dl_${transaction_id}` : `auto_dl_${docIdNum}`;
    const alreadyDownloaded =
      dlStarted || (typeof window !== 'undefined' && sessionStorage.getItem(dlKey) === '1');

    if (typeof window !== 'undefined') {
      sessionStorage.setItem(dlKey, '1');
    }

    if (!alreadyDownloaded) {
      const { blob, objectUrl } = await downloadRemotePdf(signedUrl, filename);
      if (blob && objectUrl) {
        if (createdBlobUrlRef.current) {
          URL.revokeObjectURL(createdBlobUrlRef.current);
        }
        createdBlobUrlRef.current = objectUrl;
        setCachedBlob(blob);
        setDownloadUrl(objectUrl);
      }
    }
  }, [transaction_id, dlStarted]);

  const triggerOffscreenFallback = useCallback((slug: string): boolean => {
    if (!hasSavedDataForSlug(slug)) return false;

    if (slug === 'template-1') {
      let d = defaultT1Data;
      let ds = defaultT1DesignSettings;
      try { d = JSON.parse(localStorage.getItem('t1-resume-data') || ''); } catch { }
      try {
        const raw = localStorage.getItem('t1-design-settings');
        if (raw) ds = JSON.parse(raw);
      } catch { }
      setT1Payload({ data: d, design: ds });
      setFallbackSlug('template-1');
      return true;
    }

    if (slug === 'template-2') {
      let d = defaultT2Data;
      let ds = defaultT2DesignSettings;
      try { d = JSON.parse(localStorage.getItem('t2-resume-data') || ''); } catch { }
      try {
        const raw = localStorage.getItem('t2-design-settings');
        if (raw) ds = JSON.parse(raw);
      } catch { }
      setT2Payload({ data: d, design: ds });
      setFallbackSlug('template-2');
      return true;
    }

    if (slug === 'template-3') {
      let d = defaultT3Data;
      let sec = defaultT3Sections;
      let ds = defaultT3DesignSettings;
      try { d = JSON.parse(localStorage.getItem('t3-resume-data') || ''); } catch { }
      try {
        const rawS = localStorage.getItem('t3-sections');
        if (rawS) sec = JSON.parse(rawS);
      } catch { }
      try {
        const rawDs = localStorage.getItem('t3-design-settings');
        if (rawDs) ds = JSON.parse(rawDs);
      } catch { }
      setT3Payload({ data: d, sections: sec, design: ds });
      setFallbackSlug('template-3');
      return true;
    }

    return false;
  }, []);

  // ── Transactional Commit Workflow ──────────────────────
  useEffect(() => {
    const key = `${transaction_id}|${cv_document_id}|${isFreeExport}|${retryNonce}`;
    if (processedKeyRef.current === key) return;
    processedKeyRef.current = key;

    setStage('processing');
    setStatusText('Retrieving your formatted resume…');
    setErrorDetail(null);
    setTemplateSlug(null);
    setDownloadUrl(null);
    setServerDownloadUrl(null);
    setCachedBlob(null);
    setCloudStatus('idle');
    setFallbackSlug(null);
    hasRunFallback.current = false;

    const runCommitWorkflow = async () => {
      try {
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
          setStatusText('Verifying payment and resolving template…');

          // /payments/my-cvs/ returns uploaded CVs; pending docs may not appear until upload succeeds.
          // Perform a non-blocking lookup so template resolution works both before and after upload.
          let myDoc: MyCvDocument | undefined;
          try {
            const { results } = await fetchMyCvDocuments();
            myDoc = results?.find((d: MyCvDocument) => Number(d.id) === docIdNum);
          } catch {
            // Non-fatal: continue with local/session template resolution and direct upload
          }

          const anyCached = await getPendingPdf();
          const earlySlug = detectActiveBuilderSlug(urlTemplate, anyCached?.templateSlug);
          const resolvedSlug =
            (await resolveBuilderSlugForDocument(myDoc?.template_name, [urlTemplate, earlySlug])) ||
            'template-1';

          setTemplateSlug(resolvedSlug);
          updateExportTransaction({
            templateSlug: resolvedSlug,
            phase: 'VERIFYING',
            gatewayTxnId: transaction_id || undefined,
            cvDocumentId: docIdNum,
          });

          // Tier 1: Local prepared PDF from checkout -> upload to Cloudinary -> auto-download + show Success
          setStatusText('Retrieving your prepared resume PDF…');
          const cached = await getPendingPdf(resolvedSlug);
          if (cached?.blob && cached.blob.size > 0) {
            await finalizeWithBlob(cached.blob, resolvedSlug);
            return;
          }

          // Tier 0: Server signed URL (e.g. reload or opening from another device after Cloudinary upload)
          try {
            const existingRes = await fetchMyCvDownloadUrl(docIdNum);
            const existingUrl = existingRes?.download_url || existingRes?.url;
            if (existingUrl) {
              await finalizeWithServerUrl(existingUrl, resolvedSlug, docIdNum);
              return;
            }
          } catch {
            // 404 expected before first upload
          }

          // Tier 2: Offscreen DOM regeneration from saved builder edits -> Cloudinary upload -> auto-download
          if (triggerOffscreenFallback(resolvedSlug)) {
            setStatusText('Generating your resume PDF from your saved edits…');
            return;
          }

          // Tier 3: Cross-device poll in case upload is finishing from original browser session
          setStatusText('Checking Cloud archive for your PDF…');
          let signedUrl: string | undefined;
          for (let attempt = 1; attempt <= 4; attempt++) {
            try {
              const res = await fetchMyCvDownloadUrl(docIdNum);
              signedUrl = res?.download_url || res?.url;
              if (signedUrl) break;
            } catch {
              // Still awaiting upload
            }
            if (attempt < 4) {
              await new Promise((resolve) => setTimeout(resolve, 2000));
            }
          }

          if (signedUrl) {
            await finalizeWithServerUrl(signedUrl, resolvedSlug, docIdNum);
            return;
          }

          throw new Error(
            'Your payment was verified, but no PDF draft was found in this browser to upload. Open the template below to generate and download.'
          );
        }

        // ==========================================
        // FREE EXPORT FLOW
        // ==========================================
        const earlySlug = detectActiveBuilderSlug(urlTemplate);
        const cached = await getPendingPdf(earlySlug || undefined);
        const detectedSlug = detectActiveBuilderSlug(urlTemplate, cached?.templateSlug);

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

        if (detectedSlug && triggerOffscreenFallback(detectedSlug)) {
          setStatusText('Generating your PDF from your saved edits…');
          return;
        }

        setStage('ready_no_cached');
      } catch (err) {
        console.error('[PaymentSuccess] Error in commit workflow:', err);
        const msg = err instanceof Error ? err.message : 'Unable to prepare your PDF.';
        setStatusText(msg);
        setErrorDetail(msg);
        setStage('ready_no_cached');
      }
    };

    runCommitWorkflow();
  }, [urlTemplate, cv_document_id, transaction_id, isFreeExport, retryNonce, finalizeWithBlob, finalizeWithServerUrl, triggerOffscreenFallback]);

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
          setErrorDetail('Offscreen PDF generator returned an empty document.');
          setStage('ready_no_cached');
        }
      } catch (err) {
        console.error('[PaymentSuccess] Fallback PDF generation failed:', err);
        setErrorDetail(err instanceof Error ? err.message : 'PDF generation failed.');
        setStage('ready_no_cached');
      }
    };

    generateFromFallback();
  }, [fallbackSlug, transaction_id, finalizeWithBlob]);

  const handleManualDownload = useCallback(async () => {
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
      await downloadRemotePdf(serverDownloadUrl, filename);
    }
  }, [cachedBlob, downloadUrl, serverDownloadUrl, templateSlug]);

  const handleRetryCommit = useCallback(() => {
    processedKeyRef.current = null;
    setRetryNonce((n) => n + 1);
  }, []);

  const handleRetryCloudUpload = useCallback(async () => {
    if (cachedBlob && templateSlug) {
      setStage('processing');
      setStatusText('Retrying PDF upload to Cloudinary…');
      await finalizeWithBlob(cachedBlob, templateSlug);
    }
  }, [cachedBlob, templateSlug, finalizeWithBlob]);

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

        {/* ── Cloud Upload Failed State (Never show false Success before Cloudinary commit) ── */}
        {stage === 'upload_error' && (
          <>
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-20 h-20 rounded-full bg-amber-50 flex items-center justify-center ring-8 ring-amber-50/60">
                <AlertIcon />
              </div>
              <h1 className="text-2xl font-black text-gray-900 font-heading tracking-tight">
                Cloud Upload Failed
              </h1>
              <p className="text-sm text-gray-600 leading-relaxed max-w-[380px]">
                {errorDetail || 'We generated your PDF, but could not upload it to Cloudinary Cloud yet.'}
              </p>
              {transaction_id && !isFreeExport && (
                <p className="text-xs text-gray-400 font-mono bg-gray-50 border border-gray-100 px-3 py-1 rounded-full">
                  Txn: {transaction_id}
                </p>
              )}
            </div>

            <div className="w-full flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleRetryCloudUpload}
                className="w-full flex items-center justify-center gap-2.5 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold rounded-2xl py-3.5 text-sm transition-all shadow-md hover:shadow-lg cursor-pointer"
              >
                <DownloadIcon />
                <span>Retry Cloud Upload &amp; Auto-Download</span>
              </button>

              {hasActiveDownload && (
                <button
                  type="button"
                  onClick={handleManualDownload}
                  className="w-full flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl py-2.5 text-xs transition-colors cursor-pointer"
                >
                  <DownloadIcon />
                  <span>Download Local PDF Copy</span>
                </button>
              )}
            </div>
          </>
        )}

        {/* ── Fallback State: Missing local cache & no server file yet ──────── */}
        {stage === 'ready_no_cached' && (
          <>
            <div className="flex flex-col items-center gap-3 text-center">
              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center ring-8 ${
                  errorDetail
                    ? 'bg-amber-50 ring-amber-50/60'
                    : 'bg-emerald-50 ring-emerald-50/60'
                }`}
              >
                {errorDetail ? <AlertIcon /> : <CheckCircleIcon />}
              </div>
              <h1 className="text-2xl font-black text-gray-900 font-heading tracking-tight">
                {errorDetail
                  ? 'Action Required'
                  : isFreeExport
                    ? 'Export Confirmed!'
                    : 'Payment Confirmed!'}
              </h1>
              <p className="text-sm text-gray-500 leading-relaxed max-w-[360px]">
                {!hasClientAuth
                  ? 'Your payment was verified. Sign in on this domain to restore your session and download your resume.'
                  : errorDetail
                    ? errorDetail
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
              {hasClientAuth && (
                <button
                  type="button"
                  onClick={handleRetryCommit}
                  className="w-full flex items-center justify-center gap-2 border border-purple-200 bg-purple-50 hover:bg-purple-100 text-brand-purple font-bold rounded-2xl py-3 text-sm transition-colors cursor-pointer"
                >
                  <DownloadIcon />
                  <span>Retry Automatic Download</span>
                </button>
              )}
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