import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import { A4_W, A4_H, A4_MM_W, A4_MM_H, PAGE_CUT_MARGIN } from '../a4';
import { computePageBreaks } from '../paginate';

export async function exportResumePDF(
  canvasEl: HTMLElement,
  filename = 'resume.pdf',
  onStatus?: (msg: string) => void
) {
  onStatus?.('Calculating layout...');
  
  // 1. Temporarily clear PagedEditorShell's dynamic marginTop mutations 
  // so we get a completely pristine layout identical to the Preview Modal.
  const breakables = Array.from(canvasEl.querySelectorAll<HTMLElement>('[data-page-breakable]'));
  const originalMargins = breakables.map(el => el.style.marginTop);
  breakables.forEach(el => {
    el.style.marginTop = '0px';
  });

  // 2. Compute the precise page starts on the clean layout
  const pageStarts = computePageBreaks(canvasEl);

  // 2. Render the full canvas once, then slice into pages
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
      height: sliceH, // ONLY capture the exact slice!
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      style: {
        // Shift the canvas strictly so it starts at exactly startY.
        // DO NOT add margins here. That creates duplicated content.
        transform: `translateY(-${startY}px)`,
        transformOrigin: 'top left',
        margin: '0',
        boxShadow: 'none', // Prevent the container's shadow from bleeding into the slice
        borderRadius: '0',
      },
    });

    if (i > 0) pdf.addPage();
    
    // Position the slice perfectly on the A4 PDF page, mapping the margin down.
    const sliceH_MM = (sliceH / A4_W) * A4_MM_W; 
    const marginY_MM = i === 0 ? 0 : (PAGE_CUT_MARGIN / A4_W) * A4_MM_W;
    
    pdf.addImage(png, 'PNG', 0, marginY_MM, A4_MM_W, sliceH_MM, undefined, 'FAST');
  }

  // 4. Restore the original dynamic margins so the editor isn't broken
  breakables.forEach((el, idx) => {
    el.style.marginTop = originalMargins[idx] || '';
  });

  onStatus?.('Saving PDF...');
  pdf.save(filename);
}

export async function generateT2PdfBlob(
  canvasEl: HTMLElement
): Promise<Blob> {
  const breakables = Array.from(canvasEl.querySelectorAll<HTMLElement>('[data-page-breakable]'));
  const originalMargins = breakables.map(el => el.style.marginTop);
  breakables.forEach(el => {
    el.style.marginTop = '0px';
  });

  const pageStarts = computePageBreaks(canvasEl);

  const pdf = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
    compress: true,
  });

  for (let i = 0; i < pageStarts.length; i++) {
    const startY = pageStarts[i];
    const endY = pageStarts[i + 1] ?? canvasEl.scrollHeight;
    const sliceH = Math.min(A4_H, endY - startY);

    const png = await toPng(canvasEl, {
      width: A4_W,
      height: sliceH,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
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

  breakables.forEach((el, idx) => {
    el.style.marginTop = originalMargins[idx] || '';
  });

  return pdf.output('blob');
}
