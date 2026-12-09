import { fetchClient } from './apiClient';

export const VALID_BUILDER_SLUGS = new Set(['template-1', 'template-2', 'template-3']);

const TX_STORAGE_KEY = 'aynemra_export_tx';

export type TransactionPhase =
  | 'PREPARING'
  | 'PREPARED'
  | 'AWAITING_PAYMENT'
  | 'VERIFYING'
  | 'UPLOADING'
  | 'COMMITTED'
  | 'FAILED'
  | 'CANCELLED';

export interface ExportTransactionRecord {
  txId: string;
  templateSlug: string;
  phase: TransactionPhase;
  isFree?: boolean;
  gatewayTxnId?: string;
  paymentId?: number;
  cvDocumentId?: number;
  updatedAt: number;
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCrossSubdomainCookie(name: string, value: string, maxAgeSeconds = 60 * 60 * 24): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  const encoded = encodeURIComponent(value);
  document.cookie = `${name}=${encoded}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
  const host = window.location.hostname;
  if (host === 'aynemra.site' || host.endsWith('.aynemra.site')) {
    document.cookie = `${name}=${encoded}; domain=.aynemra.site; path=/; max-age=${maxAgeSeconds}; SameSite=Lax; Secure`;
  }
}

/**
 * Persists the currently active builder template slug across sessionStorage,
 * localStorage, and cookies (shared across subdomains of aynemra.site).
 */
export function persistActiveBuilderSlug(slug: string): void {
  if (typeof window === 'undefined') return;

  sessionStorage.setItem('pending_payment_template_slug', slug);
  localStorage.setItem('active_builder_slug', slug);
  localStorage.setItem('active_builder_updated_at', String(Date.now()));
  writeCrossSubdomainCookie('active_builder_slug', slug);
}

/**
 * Starts a tracked export/payment transaction for a given template slug.
 */
export function beginExportTransaction(templateSlug: string): ExportTransactionRecord {
  const record: ExportTransactionRecord = {
    txId: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    templateSlug,
    phase: 'PREPARING',
    updatedAt: Date.now(),
  };
  persistActiveBuilderSlug(templateSlug);
  saveTransactionRecord(record);
  return record;
}

export function updateExportTransaction(
  patch: Partial<ExportTransactionRecord>
): ExportTransactionRecord | null {
  const existing = getActiveExportTransaction();
  if (!existing && !patch.templateSlug) return null;
  const next: ExportTransactionRecord = {
    txId: existing?.txId || `tx_${Date.now()}`,
    templateSlug: patch.templateSlug || existing?.templateSlug || 'template-1',
    phase: patch.phase || existing?.phase || 'PREPARING',
    isFree: patch.isFree ?? existing?.isFree,
    gatewayTxnId: patch.gatewayTxnId ?? existing?.gatewayTxnId,
    paymentId: patch.paymentId ?? existing?.paymentId,
    cvDocumentId: patch.cvDocumentId ?? existing?.cvDocumentId,
    updatedAt: Date.now(),
  };
  saveTransactionRecord(next);
  return next;
}

function saveTransactionRecord(record: ExportTransactionRecord): void {
  if (typeof window === 'undefined') return;
  const json = JSON.stringify(record);
  try {
    sessionStorage.setItem(TX_STORAGE_KEY, json);
  } catch {
    // ignore
  }
  try {
    localStorage.setItem(TX_STORAGE_KEY, json);
  } catch {
    // ignore
  }
  writeCrossSubdomainCookie('active_tx_slug', record.templateSlug);
}

export function getActiveExportTransaction(): ExportTransactionRecord | null {
  if (typeof window === 'undefined') return null;
  for (const store of [sessionStorage, localStorage]) {
    try {
      const raw = store.getItem(TX_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ExportTransactionRecord;
        if (parsed?.templateSlug && Date.now() - (parsed.updatedAt || 0) <= 24 * 60 * 60 * 1000) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
  }
  return null;
}

/**
 * Resolves the template slug associated with a checkout/export flow in strict
 * priority order without blindly defaulting to an unrelated template.
 */
export function detectActiveBuilderSlug(
  urlTemplate?: string | null,
  cachedSlug?: string | null
): string | null {
  const isValid = (slug: string | null | undefined): slug is string =>
    Boolean(slug && VALID_BUILDER_SLUGS.has(slug));

  if (isValid(urlTemplate)) return urlTemplate;

  const tx = getActiveExportTransaction();
  if (isValid(tx?.templateSlug)) return tx.templateSlug;

  if (typeof window !== 'undefined') {
    const sessionSlug = sessionStorage.getItem('pending_payment_template_slug');
    if (isValid(sessionSlug)) return sessionSlug;

    const lsSlug = localStorage.getItem('active_builder_slug');
    if (isValid(lsSlug)) return lsSlug;

    const cookieSlug = readCookie('active_builder_slug') || readCookie('active_tx_slug');
    if (isValid(cookieSlug)) return cookieSlug;
  }

  if (isValid(cachedSlug)) return cachedSlug;

  if (typeof window !== 'undefined') {
    if (localStorage.getItem('t1-resume-data')) return 'template-1';
    if (localStorage.getItem('t2-resume-data')) return 'template-2';
    if (localStorage.getItem('t3-resume-data')) return 'template-3';
  }

  return null;
}

export function hasSavedDataForSlug(slug: string): boolean {
  if (typeof window === 'undefined') return false;
  if (slug === 'template-1') return Boolean(localStorage.getItem('t1-resume-data'));
  if (slug === 'template-2') return Boolean(localStorage.getItem('t2-resume-data'));
  if (slug === 'template-3') return Boolean(localStorage.getItem('t3-resume-data'));
  return false;
}

export function formatBuilderSlugLabel(slug: string | null): string {
  if (slug === 'template-1') return 'Template 1';
  if (slug === 'template-2') return 'Template 2';
  if (slug === 'template-3') return 'Template 3';
  return 'Resume Builder';
}

/**
 * Safely triggers a PDF download from a Blob or object URL across desktop and mobile browsers.
 */
export function triggerPdfDownload(blobOrUrl: Blob | string, filename: string): string {
  const isBlob = typeof blobOrUrl !== 'string';
  const url = isBlob ? URL.createObjectURL(blobOrUrl) : blobOrUrl;

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener noreferrer';
  // Avoid display:none which can suppress downloads in certain mobile browsers/WebViews
  a.style.position = 'fixed';
  a.style.left = '-9999px';
  a.style.top = '0';
  a.style.opacity = '0';
  a.style.pointerEvents = 'none';

  document.body.appendChild(a);
  a.click();

  window.setTimeout(() => {
    if (a.parentNode) a.parentNode.removeChild(a);
  }, 2000);

  return url;
}

/**
 * Fetches a remote signed PDF URL into a same-origin Blob so `<a download>`
 * preserves the filename instead of navigating away, falling back to a new tab
 * if CORS restricts fetch access.
 */
export async function downloadRemotePdf(
  url: string,
  filename: string
): Promise<{ blob: Blob | null; objectUrl: string | null }> {
  try {
    const res = await fetch(url);
    if (res.ok) {
      const blob = await res.blob();
      if (blob.size > 0) {
        const objectUrl = triggerPdfDownload(blob, filename);
        return { blob, objectUrl };
      }
    }
  } catch {
    // CORS or network error — fall back to opening in a new tab
  }

  window.open(url, '_blank', 'noopener,noreferrer');
  return { blob: null, objectUrl: null };
}

/**
 * Upload a CV PDF to Cloudinary via the backend.
 * Only callable by the authenticated owner of the CV document after successful payment.
 *
 * POST /payments/cv-documents/{cv_document_id}/upload/
 * Content-Type: multipart/form-data (field: pdf_file)
 * Requires: Authorization: Bearer <access_token>
 */
export async function uploadCvPdf(
  cvDocumentId: number,
  pdfFile: File
): Promise<{ success: boolean }> {
  const formData = new FormData();
  formData.append('pdf_file', pdfFile);

  await fetchClient<void>(`payments/cv-documents/${cvDocumentId}/upload/`, {
    method: 'POST',
    body: formData,
  });

  return { success: true };
}

export interface MyCvDocument {
  id: number;
  title?: string;
  file_name?: string;
  template_name: string;
  file_size?: number | null;
  status?: string;
  uploaded_at?: string | null;
  download_url: string;
  created_at: string;
}

export interface MyCvDocumentListResponse {
  count: number;
  results: MyCvDocument[];
}

export function fetchMyCvDocuments(): Promise<MyCvDocumentListResponse> {
  return fetchClient<MyCvDocumentListResponse>('payments/my-cvs/', {}, false, false);
}

export function fetchMyCvDownloadUrl(
  cvDocumentId: number
): Promise<{ download_url?: string; url?: string; secure_url?: string; pdf_url?: string }> {
  return fetchClient<{ download_url?: string; url?: string; secure_url?: string; pdf_url?: string }>(
    `payments/my-cvs/${cvDocumentId}/download/`,
    {},
    false,
    false
  );
}
