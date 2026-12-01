'use client';
import React, { useEffect, useState, useCallback, Suspense, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { uploadCvPdf } from '@/lib/paymentClient';
import { getPendingPdf, savePendingPdf } from '@/lib/pdfStorage';

// Fallback renderers in case IndexedDB cache was unavailable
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

type Stage = 'processing' | 'success' | 'ready_no_cached';
type CloudStatus = 'idle' | 'uploading' | 'synced' | 'error';

const VALID_SLUGS = new Set(['template-1', 'template-2', 'template-3']);

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

function detectTemplateSlug(
  urlTemplate: string | null,
  cachedSlug?: string | null
): string | null {

  const isValid = (slug: string | null | undefined) =>
    Boolean(slug && VALID_SLUGS.has(slug));

  // Priority 1: Explicit URL template
  if (isValid(urlTemplate)) {
    return urlTemplate;
  }

  if (typeof window !== 'undefined') {

    // Priority 2: Current payment template in this tab
    const sessionSlug = sessionStorage.getItem(
      'pending_payment_template_slug'
    );

    if (isValid(sessionSlug)) {
      return sessionSlug!;
    }

    // Priority 3: Active builder template
    const lsSlug = localStorage.getItem('active_builder_slug');

    if (isValid(lsSlug)) {
      return lsSlug!;
    }

    // Priority 4: Cookie
    const cookieSlug = readCookie('active_builder_slug');

    if (isValid(cookieSlug)) {
      return cookieSlug!;
    }
  }

  // Priority 5: Cached PDF template
  if (isValid(cachedSlug)) {
    return cachedSlug!;
  }

  return null;
}

function hasSavedDataForSlug(slug: string): boolean {
  if (typeof window === 'undefined') return false;
  if (slug === 'template-1') return Boolean(localStorage.getItem('t1-resume-data'));
  if (slug === 'template-2') return Boolean(localStorage.getItem('t2-resume-data'));
  if (slug === 'template-3') return Boolean(localStorage.getItem('t3-resume-data'));
  return false;
}

function triggerBrowserDownload(blobUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = blobUrl;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    if (a.parentNode) a.parentNode.removeChild(a);
  }, 1500);
}

function formatSlugLabel(slug: string | null): string {
  if (slug === 'template-1') return 'Template 1';
  if (slug === 'template-2') return 'Template 2';
  if (slug === 'template-3') return 'Template 3';
  return 'Resume Builder';
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();

  const cv_document_id = searchParams.get('cv_document_id') ?? '';
  const transaction_id = searchParams.get('transaction_id') ?? '';
  const urlTemplate = searchParams.get('template');

  const [stage, setStage] = useState<Stage>('success');
  const [cloudStatus, setCloudStatus] = useState<CloudStatus>('idle');
  const [statusText, setStatusText] = useState('Verifying payment and preparing your PDF…');
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [templateSlug, setTemplateSlug] = useState<string | null>(null);

  // Offscreen fallback state when IndexedDB cache is empty
  const [fallbackSlug, setFallbackSlug] = useState<'template-1' | 'template-2' | 'template-3' | null>(null);
  const [t1Payload, setT1Payload] = useState<{ data: T1ResumeData; design: T1DesignSettings } | null>(null);
  const [t2Payload, setT2Payload] = useState<{ data: T2ResumeData; design: T2DesignSettings } | null>(null);
  const [t3Payload, setT3Payload] = useState<{ data: ResumeData; sections: Section[]; design: DesignSettings } | null>(null);

  const hasProcessed = useRef(false);
  const hasRunFallback = useRef(false);

  const finalizeWithBlob = useCallback(async (blob: Blob, resolvedSlug: string) => {
    const filename = `Aynemra_Resume_${resolvedSlug.replace('-', '_').toUpperCase()}.pdf`;
    const blobUrl = URL.createObjectURL(blob);
    setDownloadUrl(blobUrl);
    setTemplateSlug(resolvedSlug);
    setStage('success');
    setStatusText('All done! Your resume download has started.');

    // Automatically download the PDF as soon as it is ready.
    // The existing hasProcessed ref prevents duplicate workflow execution.
    triggerBrowserDownload(blobUrl, filename);

    // Upload to backend Cloudinary in parallel without blocking the user's download
    if (cv_document_id) {
      setCloudStatus('uploading');
      try {
        const file = new File([blob], `${resolvedSlug}_Resume.pdf`, { type: 'application/pdf' });
        await uploadCvPdf(Number(cv_document_id), file);
        setCloudStatus('synced');
      } catch (err) {
        console.warn('[AutoUpload] Backend upload warning:', err);
        setCloudStatus('error');
      }
    }
  }, [cv_document_id, transaction_id]);

  // Primary workflow: retrieve cached PDF from IndexedDB, or mount fallback offscreen generator
  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const runAutoWorkflow = async () => {
      try {
        setStatusText('Payment verified. Preparing your PDF...');

        // Detect template immediately
        const earlySlug = detectTemplateSlug(urlTemplate);

        if (earlySlug) {
          setTemplateSlug(earlySlug);
        }

        // Retrieve the prepared PDF from IndexedDB
        const cached = await getPendingPdf();

        const detectedSlug = detectTemplateSlug(
          urlTemplate,
          cached?.templateSlug
        );

        if (detectedSlug) {
          setTemplateSlug(detectedSlug);
        }

        // Fallback: if IndexedDB cache is missing but saved localStorage data exists, render & generate here
        if (detectedSlug && hasSavedDataForSlug(detectedSlug)) {
          setStatusText('Generating your PDF from your saved edits…');
          if (detectedSlug === 'template-1') {
            let d = defaultT1Data;
            let ds = defaultT1DesignSettings;
            try { d = JSON.parse(localStorage.getItem('t1-resume-data') || ''); } catch { }
            try { const raw = localStorage.getItem('t1-design-settings'); if (raw) ds = JSON.parse(raw); } catch { }
            setT1Payload({ data: d, design: ds });
            setFallbackSlug('template-1');
            return;
          }
          if (detectedSlug === 'template-2') {
            let d = defaultT2Data;
            let ds = defaultT2DesignSettings;
            try { d = JSON.parse(localStorage.getItem('t2-resume-data') || ''); } catch { }
            try { const raw = localStorage.getItem('t2-design-settings'); if (raw) ds = JSON.parse(raw); } catch { }
            setT2Payload({ data: d, design: ds });
            setFallbackSlug('template-2');
            return;
          }
          if (detectedSlug === 'template-3') {
            let d = defaultT3Data;
            let sec = defaultT3Sections;
            let ds = defaultT3DesignSettings;
            try { d = JSON.parse(localStorage.getItem('t3-resume-data') || ''); } catch { }
            try { const rawS = localStorage.getItem('t3-sections'); if (rawS) sec = JSON.parse(rawS); } catch { }
            try { const rawDs = localStorage.getItem('t3-design-settings'); if (rawDs) ds = JSON.parse(rawDs); } catch { }
            setT3Payload({ data: d, sections: sec, design: ds });
            setFallbackSlug('template-3');
            return;
          }
        }

        setStatusText(
          'Payment confirmed, but PDF could not be prepared. Please return to your template and try again.'
        );
      } catch (err) {
        console.error('[PaymentSuccess] Error in workflow:', err);
        setStatusText(
          'Payment confirmed, but PDF could not be prepared. Please return to your template and try again.'
        );
      }
    };

    runAutoWorkflow();
  }, [urlTemplate, finalizeWithBlob]);

  // Fallback effect: runs once offscreen canvas mounts
  useEffect(() => {
    if (!fallbackSlug || hasRunFallback.current) return;
    hasRunFallback.current = true;

    const generateFromFallback = async () => {
      try {
        await document.fonts.ready;
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        await new Promise((r) => setTimeout(r, 350));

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

        if (blob) {
          await savePendingPdf(blob, fallbackSlug);
          await finalizeWithBlob(blob, fallbackSlug);
        } else {
          setStatusText(
            'Payment confirmed, but PDF could not be prepared. Please return to your template and try again.'
          );
        }
      } catch (err) {
        console.error('[PaymentSuccess] Fallback PDF generation failed:', err);
        setStatusText(
          'Payment confirmed, but PDF could not be prepared. Please return to your template and try again.'
        );
      }
    };

    generateFromFallback();
  }, [fallbackSlug, finalizeWithBlob]);

  const handleManualDownload = useCallback(() => {
    if (downloadUrl) {
      const slug = templateSlug || 'resume';
      triggerBrowserDownload(
        downloadUrl,
        `Aynemra_Resume_${slug.replace('-', '_').toUpperCase()}.pdf`
      );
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

        {/* ── Success State: Auto-downloaded & Cloud Synced ──────────────────── */}
        {stage === 'success' && (
          <>
            <div className="flex flex-col items-center gap-3 text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-50 flex items-center justify-center ring-8 ring-emerald-50/60 animate-in zoom-in-75 duration-300">
                <CheckCircleIcon />
              </div>
              <h1 className="text-2xl font-black text-gray-900 font-heading tracking-tight mt-1">
                Payment Successful!
              </h1>
              <p className="text-sm text-gray-500 leading-relaxed max-w-[380px]">
                {downloadUrl
                  ? 'Your payment is verified. Your PDF download has started automatically.'
                  : statusText}
              </p>
            </div>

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
            </div>

            <div className="w-full flex flex-col gap-3">
              <button
                onClick={handleManualDownload}
                disabled={!downloadUrl}
                className={`w-full flex items-center justify-center gap-2.5 bg-brand-green hover:bg-brand-green-hover text-white font-bold rounded-2xl py-3.5 text-sm transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <DownloadIcon />

                <span>
                  {downloadUrl
                    ? 'Download Resume (PDF)'
                    : 'Preparing PDF...'}
                </span>
              </button>
              <p className="text-[11px] text-gray-400 text-center -mt-1">
                {downloadUrl
                  ? "If your download didn't start automatically, click the button above."
                  : 'Your PDF will be ready shortly. Please keep this page open.'}
              </p>

              <div className="flex flex-col sm:flex-row gap-2.5">
                {templateSlug && (
                  <Link
                    href={`/builder/${templateSlug}`}
                    className="flex-1 flex items-center justify-center gap-2 border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-xl py-2.5 text-xs transition-colors"
                  >
                    <EditIcon />
                    <span>Back to {formatSlugLabel(templateSlug)}</span>
                  </Link>
                )}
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

        {/* ── Fallback State: Cross-origin or empty local state ─────────────── */}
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
                {templateSlug
                  ? 'Your transaction was verified. Open your modified resume below to automatically download your PDF.'
                  : 'Your transaction was verified. Visit the template gallery or return to your builder tab to download your resume.'}
              </p>
              {transaction_id && (
                <p className="text-xs text-gray-400 font-mono bg-gray-50 border border-gray-100 px-3 py-1 rounded-full">
                  Txn: {transaction_id}
                </p>
              )}
            </div>

            <div className="w-full flex flex-col gap-2.5 pt-2">
              {templateSlug ? (
                <Link
                  href={`/builder/${templateSlug}?auto_download=1`}
                  className="w-full flex items-center justify-center gap-2.5 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold rounded-2xl py-3.5 text-sm transition-all shadow-md hover:shadow-lg"
                >
                  <DownloadIcon />
                  <span>Download from {formatSlugLabel(templateSlug)}</span>
                </Link>
              ) : (
                <Link
                  href="/dashboard/templates"
                  className="w-full flex items-center justify-center gap-2.5 bg-brand-purple hover:bg-brand-purple-hover text-white font-bold rounded-2xl py-3.5 text-sm transition-all shadow-md hover:shadow-lg"
                >
                  <TemplatesIcon />
                  <span>Go to Template Gallery</span>
                </Link>
              )}

              {templateSlug && (
                <Link
                  href="/dashboard/templates"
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

      {/* Offscreen Fallback Export Canvases (only mounted when cache wasn't in IndexedDB) */}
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
