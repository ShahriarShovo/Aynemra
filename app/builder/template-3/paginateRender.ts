import { toPng } from 'html-to-image';
import { A4_W, A4_H, A4_MM_H } from './a4';
import { computePageBreaks } from './paginate';

export interface RasterPage {
  dataUrl: string;   // PNG data URL of this page slice
  sliceMM: number;   // height of this slice when placed on A4 (mm)
  yOffsetMM: number; // Y offset from top of A4 (mm)
}

export async function rasterizePages(source: HTMLElement): Promise<RasterPage[]> {
  const pageStarts = computePageBreaks(source);
  const totalH = source.scrollHeight;
  const out: RasterPage[] = [];

  for (let i = 0; i < pageStarts.length; i++) {
    const startY = i === 0 ? 0 : pageStarts[i];
    const endY = pageStarts[i + 1] ?? totalH;
    const sliceH = Math.max(1, Math.min(A4_H, endY - startY));

    const dataUrl = await toPng(source, {
      width: A4_W,
      height: sliceH,
      pixelRatio: 2,
      backgroundColor: '#ffffff',
      style: {
        opacity: '1',
        transform: `translateY(-${startY}px)`,
        transformOrigin: 'top left',
        margin: '0',
        boxShadow: 'none',
        borderRadius: '0',
      },
    });

    // Calculate vertical offset for the PDF page.
    // First page starts at the top (canvas padding handles the visual gap).
    // Subsequent pages need PAGE_TOP_PAD injected to simulate the top margin.
    const PAGE_TOP_PAD = 40; // match the padding in ResumeCanvas
    const yOffset = i === 0 ? 0 : PAGE_TOP_PAD;

    out.push({
      dataUrl,
      sliceMM: (sliceH / A4_H) * A4_MM_H,
      yOffsetMM: (yOffset / A4_H) * A4_MM_H,
    });
  }

  return out;
}
