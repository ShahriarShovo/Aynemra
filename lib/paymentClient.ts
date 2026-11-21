import { fetchClient } from './apiClient';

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

  // fetchClient skips Content-Type when body is FormData (browser sets multipart boundary)
  await fetchClient<void>(`payments/cv-documents/${cvDocumentId}/upload/`, {
    method: 'POST',
    body: formData,
  });

  return { success: true };
}
