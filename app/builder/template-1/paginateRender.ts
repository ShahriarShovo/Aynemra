import { toPng } from 'html-to-image';
import { A4_W } from './a4';
import { applyPageLayout, A4_PX } from './paginateLayout';

export interface RasterPage {
  dataUrl: string;
}

export async function rasterizePages(source: HTMLElement): Promise<RasterPage[]> {
  // Apply the same page-layout mutations the preview modal applies,
  // so blocks straddle page boundaries identically.
  const pageCount = applyPageLayout(source);
  const totalH = source.scrollHeight;

  console.log('[rasterize] pageCount:', pageCount, 'totalH:', totalH, 'A4_PX:', A4_PX);

  const sidebarEl = source.querySelector<HTMLElement>('[data-sidebar-layer]');
  const sidebarColor = sidebarEl?.style.backgroundColor || '#1E2A3A';

  // One full-height screenshot of the mutated canvas
  const fullDataUrl = await toPng(source, {
    width: A4_W,
    height: totalH,
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    style: {
      opacity: '1',
      transform: 'none',
      margin: '0',
      boxShadow: 'none',
      borderRadius: '0',
    },
  });

  const img = new Image();
  img.src = fullDataUrl;
  await new Promise<void>((res, rej) => {
    img.onload = () => res();
    img.onerror = () => rej(new Error('Failed to load screenshot'));
  });

  const ratio = 2;
  const fullCanvas = document.createElement('canvas');
  fullCanvas.width = A4_W * ratio;
  fullCanvas.height = totalH * ratio;
  fullCanvas.getContext('2d')!.drawImage(img, 0, 0, fullCanvas.width, fullCanvas.height);

  const out: RasterPage[] = [];

  for (let i = 0; i < pageCount; i++) {
    const startY = i * A4_PX;

    const pageCanvas = document.createElement('canvas');
    pageCanvas.width = A4_W * ratio;
    pageCanvas.height = A4_PX * ratio;
    const ctx = pageCanvas.getContext('2d')!;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

    ctx.drawImage(
      fullCanvas,
      0, startY * ratio,
      A4_W * ratio, A4_PX * ratio,
      0, 0,
      A4_W * ratio, A4_PX * ratio
    );

    // Extend sidebar color if last page has less content
    if (i === pageCount - 1 && sidebarColor) {
      // sidebar column is already captured in the screenshot — no extra fill needed
      // as applyPageLayout locks minHeight to a full multiple of A4_PX
    }

    out.push({ dataUrl: pageCanvas.toDataURL('image/png') });
  }

  console.log('[rasterize] produced pages:', out.length);
  return out;
}
