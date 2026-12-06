import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import { A4_W, A4_H, A4_MM_W, A4_MM_H, PAGE_CUT_MARGIN } from '../a4';
import { computePageBreaks } from '../paginate';

async function renderT2PdfDocument(
  canvasEl: HTMLElement,
  onStatus?: (msg: string) => void
): Promise<jsPDF> {
  onStatus?.('Calculating layout...');

  // 1. Temporarily clear PagedEditorShell's dynamic marginTop mutations
  //    so we capture a clean layout identical to the Preview Modal.
  const breakables = Array.from(canvasEl.querySelectorAll<HTMLElement>('[data-page-breakable]'));
  const originalMargins = breakables.map((el) => el.style.marginTop);
  breakables.forEach((el) => {
    el.style.marginTop = '0px';
  });

  try {
    // Wait until browser fonts are fully loaded
    await document.fonts.ready;

    const pageStarts = computePageBreaks(canvasEl);

    const pdf = new jsPDF({
      unit: 'mm',
      format: 'a4',
      orientation: 'portrait',
      compress: true,
    });

    for (let i = 0; i < pageStarts.length; i++) {
      onStatus?.(`Rendering page ${i + 1} of ${pageStarts.length}...`);
      const startY = pageStarts[i];
      const endY = pageStarts[i + 1] ?? canvasEl.scrollHeight;
      const sliceH = Math.min(A4_H, endY - startY);

      const png = await toPng(canvasEl, {
        width: A4_W,
        height: sliceH,
        pixelRatio: 2,
        backgroundColor: '#ffffff',

        // Prevent cross-origin CSSStyleSheet access
        skipFonts: true,

        style: {
          transform: `translateY(-${startY}px)`,
          transformOrigin: 'top left',
          margin: '0',
          boxShadow: 'none',
          borderRadius: '0',
        },
      });

      if (i > 0) pdf.addPage();

      const sliceH_MM = (sliceH / A4_W) * A4_MM_W;
      const marginY_MM = i === 0 ? 0 : (PAGE_CUT_MARGIN / A4_W) * A4_MM_W;
      pdf.addImage(png, 'PNG', 0, marginY_MM, A4_MM_W, sliceH_MM, undefined, 'FAST');
    }

    return pdf;
  } finally {
    // Always restore original dynamic margins even if an error occurs
    breakables.forEach((el, idx) => {
      el.style.marginTop = originalMargins[idx] || '';
    });
  }
}

export async function exportResumePDF(
  canvasEl: HTMLElement,
  filename = 'resume.pdf',
  onStatus?: (msg: string) => void
) {
  const pdf = await renderT2PdfDocument(canvasEl, onStatus);
  onStatus?.('Saving PDF...');
  pdf.save(filename);
}

export async function generateT2PdfBlob(
  canvasEl: HTMLElement
): Promise<Blob> {
  const pdf = await renderT2PdfDocument(canvasEl);
  return pdf.output('blob');
}
