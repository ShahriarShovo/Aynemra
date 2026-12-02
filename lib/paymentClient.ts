import { fetchClient } from './apiClient';

export const VALID_BUILDER_SLUGS = new Set(['template-1', 'template-2', 'template-3']);

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return match ? decodeURIComponent(match[1]) : null;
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

  const maxAge = 60 * 60 * 24;
  document.cookie =
    `active_builder_slug=${encodeURIComponent(slug)}; path=/; max-age=${maxAge}; SameSite=Lax`;

  if (
    window.location.hostname === 'aynemra.site' ||
    window.location.hostname.endsWith('.aynemra.site')
  ) {
    document.cookie =
      `active_builder_slug=${encodeURIComponent(slug)}; domain=.aynemra.site; path=/; max-age=${maxAge}; SameSite=Lax`;
  }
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

  if (typeof window !== 'undefined') {
    const sessionSlug = sessionStorage.getItem('pending_payment_template_slug');
    if (isValid(sessionSlug)) return sessionSlug;

    const lsSlug = localStorage.getItem('active_builder_slug');
    if (isValid(lsSlug)) return lsSlug;

    const cookieSlug = readCookie('active_builder_slug');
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
