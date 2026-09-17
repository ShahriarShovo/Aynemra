import jsPDF from 'jspdf';
import { toPng } from 'html-to-image';
import { A4_MM_W, A4_MM_H } from '../a4';

/**
 * Export a list of pre-rendered, A4-sized DOM page elements to a PDF.
 * Each element is screenshotted individually — no pixel slicing needed.
 */
export async function exportPageElementsToPdf(
  pageElements: HTMLElement[],
  filename = 'resume.pdf',
  onStatus?: (msg: string) => void,
) {
  onStatus?.('Rendering pages…');

  const pdf = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
    compress: true,
  });

  for (let i = 0; i < pageElements.length; i++) {
    const el = pageElements[i];
    const dataUrl = await toPng(el, {
      width: el.offsetWidth,
      height: el.offsetHeight,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
    });
    if (i > 0) pdf.addPage();
    pdf.addImage(dataUrl, 'PNG', 0, 0, A4_MM_W, A4_MM_H, undefined, 'FAST');

    // Branding footer
    pdf.setFontSize(7);
    pdf.setTextColor(160, 160, 160);
    pdf.text('www.aynemra.site', 8, A4_MM_H - 5);
    pdf.text('POWERED BY AYNEMRA', A4_MM_W - 8, A4_MM_H - 5, { align: 'right' });
  }

  onStatus?.('Saving PDF…');
  pdf.save(filename);
}
