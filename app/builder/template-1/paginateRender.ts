import { toPng, getFontEmbedCSS } from 'html-to-image';
import { A4_W } from './a4';
import { applyPageLayout, A4_PX } from './paginateLayout';

export interface RasterPage {
  dataUrl: string;
}
// Call this once, ideally when the component mounts or before the first export
let cachedFontCSS: string | null = null;

export async function rasterizePages(
  source: HTMLElement,
  showBranding = false,
): Promise<RasterPage[]> {
  // Apply the same page-layout mutations the preview modal applies,
  // so blocks straddle page boundaries identically.
  const pageCount = applyPageLayout(source);
  const totalH = source.scrollHeight;

  console.log('[rasterize] pageCount:', pageCount, 'totalH:', totalH, 'A4_PX:', A4_PX);

  //wait for all fonts to load before taking the screenshot, otherwise the text may be rendered with fallback fonts and then re-rendered with the correct font, causing a mismatch between the screenshot and the final PDF.
  await document.fonts.ready;

  if (!cachedFontCSS) {
    try {
      // This function will still fail if the stylesheet is cross-origin.
      // But if it succeeds (e.g., via a CORS-enabled font service), it caches the result.
      cachedFontCSS = await getFontEmbedCSS(source);
    } catch (e) {
      console.warn('Could not pre-fetch font CSS, proceeding without embedding.', e);
      cachedFontCSS = ''; // Fallback to no embedding
    }
  }
  // One full-height screenshot of the mutated canvas
  const fullDataUrl = await toPng(source, {
    width: A4_W,
    height: totalH,
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    fontEmbedCSS: cachedFontCSS,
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

    // Draw branding footer on every page using canvas API.
    // The DOM inline bar already shows on the last page (captured in the screenshot),
    // so only draw programmatically on non-last pages to avoid duplication.
    if (showBranding && i < pageCount - 1) {
      const py = (A4_PX - 10) * ratio;
      ctx.font = `${9 * ratio}px system-ui, -apple-system, sans-serif`;
      ctx.textBaseline = 'alphabetic';

      // Left text — white, inside the dark sidebar column
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.textAlign = 'left';
      ctx.fillText('www.aynemra.site', 16 * ratio, py);

      // Right text — gray, in the white content area
      ctx.fillStyle = '#a0a0a0';
      ctx.textAlign = 'right';
      ctx.fillText('POWERED BY AYNEMRA', (A4_W - 24) * ratio, py);

      ctx.textAlign = 'left'; // reset
    }

    out.push({ dataUrl: pageCanvas.toDataURL('image/png') });
  }

  console.log('[rasterize] produced pages:', out.length);
  return out;
}
