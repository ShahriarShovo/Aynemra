import jsPDF from 'jspdf';
import { A4_MM_W, A4_MM_H } from '../a4';
import { rasterizePages } from '../paginateRender';

/**
 * Export the full canvas as a PDF, automatically slicing it into A4 pages.
 */
export async function exportToPdf(
  source: HTMLElement,
  filename = 'resume.pdf',
  onStatus?: (msg: string) => void,
) {
  onStatus?.('Rendering pages…');

  const pages = await rasterizePages(source);

  const pdf = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
    compress: true,
  });

  pages.forEach((p, i) => {
    if (i > 0) pdf.addPage();
    pdf.addImage(p.dataUrl, 'PNG', 0, p.yOffsetMM, A4_MM_W, p.sliceMM, undefined, 'FAST');

    // Branding footer (only if branding is shown, but for template-3 we just add it to pdf directly as before)
    pdf.setFontSize(7);
    pdf.setTextColor(160, 160, 160);
    pdf.text('www.aynemra.site', 8, A4_MM_H - 5);
    pdf.text('POWERED BY AYNEMRA', A4_MM_W - 8, A4_MM_H - 5, { align: 'right' });
  });

  onStatus?.('Saving PDF…');
  pdf.save(filename);
}
