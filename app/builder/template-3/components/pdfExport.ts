import jsPDF from 'jspdf';
import { A4_MM_W, A4_MM_H, PAGE_TOP_PAD, A4_H } from '../a4';
import { rasterizePages } from '../paginateRender';
import { getPaginationSource } from '../paginateSource';

export async function exportToPdf(
  fallbackSource: HTMLElement,
  filename = 'resume.pdf',
  onStatus?: (msg: string) => void
) {
  onStatus?.('Rendering pages…');

  const source = getPaginationSource() ?? fallbackSource;
  const pages = await rasterizePages(source);

  const pdf = new jsPDF({
    unit: 'mm',
    format: 'a4',
    orientation: 'portrait',
    compress: true,
  });

  const topPadMM = (PAGE_TOP_PAD / A4_H) * A4_MM_H;

  pages.forEach((p, i) => {
    if (i > 0) pdf.addPage();
    const y = i === 0 ? 0 : topPadMM;
    pdf.addImage(p.dataUrl, 'PNG', 0, y, A4_MM_W, p.sliceMM, undefined, 'FAST');
  });

  onStatus?.('Saving PDF…');
  pdf.save(filename);
}
