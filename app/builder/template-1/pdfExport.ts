import jsPDF from 'jspdf';
import { A4_MM_W, A4_MM_H } from './a4';
import { rasterizePages } from './paginateRender';

export async function exportToPdf(
  source: HTMLElement,
  filename = 'resume.pdf',
  onStatus?: (msg: string) => void,
  showBranding = false,
) {
  onStatus?.('Rendering pages…');

  const pages = await rasterizePages(source, showBranding);

  const pdf = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
    compress: true,
  });

  pages.forEach((p, i) => {
    if (i > 0) pdf.addPage();
    pdf.addImage(p.dataUrl, 'PNG', 0, 0, A4_MM_W, A4_MM_H, undefined, 'FAST');
  });

  onStatus?.('Saving PDF…');
  pdf.save(filename);
}

export async function generateT1PdfBlob(
  source: HTMLElement,
  showBranding = false,
): Promise<Blob> {
  const pages = await rasterizePages(source, showBranding);

  const pdf = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
    compress: true,
  });

  pages.forEach((p, i) => {
    if (i > 0) pdf.addPage();
    pdf.addImage(p.dataUrl, 'PNG', 0, 0, A4_MM_W, A4_MM_H, undefined, 'FAST');
  });

  return pdf.output('blob');
}
