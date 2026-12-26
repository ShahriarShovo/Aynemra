import { toPng } from 'html-to-image';
import jsPDF from 'jspdf';
import { A4_W, A4_H, A4_MM_W, A4_MM_H } from '../a4';
import { paginateT2, T2_BRANDING } from '../paginate';
import { waitForAssets } from '../../shared/paging';

async function renderT2PdfDocument(
  canvasEl: HTMLElement,
  onStatus?: (msg: string) => void
): Promise<jsPDF> {
  onStatus?.('Calculating layout...');
  await waitForAssets(canvasEl);

  // Editor ও Preview যে function ব্যবহার করে সেটাই
  const { pageCount } = paginateT2(canvasEl);
  const showBranding = canvasEl.dataset.branding === '1';

  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });

  // প্রতিটা page আলাদা A4 frame বানিয়ে ছবি তোলা হয় (Preview modal-এর মতো)
  const host = document.createElement('div');
  host.style.cssText = `position:fixed;top:0;left:-10000px;width:${A4_W}px;pointer-events:none;`;
  document.body.appendChild(host);

  try {
    for (let i = 0; i < pageCount; i++) {
      onStatus?.(`Rendering page ${i + 1} of ${pageCount}...`);

      const page = document.createElement('div');
      page.style.cssText = `position:relative;width:${A4_W}px;height:${A4_H}px;overflow:hidden;background:#fff;`;

      const copy = canvasEl.cloneNode(true) as HTMLElement;
      copy.style.marginTop = `-${i * A4_H}px`;
      copy.style.boxShadow = 'none';
      page.appendChild(copy);
      if (showBranding) page.insertAdjacentHTML('beforeend', T2_BRANDING);

      host.replaceChildren(page);
      await waitForAssets(page);

      const png = await toPng(page, {
        width: A4_W,
        height: A4_H,
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        // Prevent cross-origin CSSStyleSheet access
        skipFonts: true,
      });

      if (i > 0) pdf.addPage();
      pdf.addImage(png, 'PNG', 0, 0, A4_MM_W, A4_MM_H, undefined, 'FAST');
    }
    return pdf;
  } finally {
    host.remove();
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
