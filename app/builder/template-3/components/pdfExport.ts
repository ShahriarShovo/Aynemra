/**
 * Shared PDF export utility.
 *
 * Strategy:
 * 1. Find the inner resume canvas element (no break-line overlays)
 * 2. Temporarily strip CSS transform (scale) so html-to-image captures at 1:1
 * 3. Temporarily hide all PagedEditorShell break-line indicators
 * 4. Capture the canvas at 2× pixelRatio
 * 5. Slice the image into A4 pages (each slice = 794 × 1123 px equiv.)
 * 6. Restore everything
 */

export const A4_PAGE_HEIGHT_PX = Math.round(794 * (297 / 210)); // ≈ 1123 px

export async function exportToPdf(
  element: HTMLElement,
  filename: string,
  onStatus?: (msg: string) => void,
): Promise<void> {
  const { toPng } = await import('html-to-image');
  const { jsPDF } = await import('jspdf');

  // ── 1. Strip CSS transform so html-to-image sees the true 1:1 layout ─────────
  // Editor applies transform:scale(fontScale) for the font-size preview feature.
  // html-to-image captures the element at its CSS dimensions, not visual dimensions,
  // so the transform must be removed during capture to get the correct layout.
  const prevTransform = element.style.transform;
  const prevTransformOrigin = element.style.transformOrigin;
  element.style.transform = 'none';
  element.style.transformOrigin = '';

  // ── 2. Hide all page-break visual indicators ─────────────────────────────────
  const hidden: { el: HTMLElement; prev: string }[] = [];
  document.querySelectorAll<HTMLElement>('[data-page-break-line]').forEach(el => {
    hidden.push({ el, prev: el.style.visibility });
    el.style.visibility = 'hidden';
  });

  try {
    // ── 3. Capture at natural (unscaled) element dimensions ───────────────────
    const pixelRatio = 2;
    const dataUrl = await toPng(element, {
      pixelRatio,
      backgroundColor: '#ffffff',
      width: element.offsetWidth,
      height: element.scrollHeight,
      skipAutoScale: true,
    });

    // ── 4. Build the PDF ──────────────────────────────────────────────────────
    const img = await loadImage(dataUrl);
    const naturalW = img.naturalWidth;
    const naturalH = img.naturalHeight;

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pageW_mm = pdf.internal.pageSize.getWidth();  // 210 mm
    const pageH_mm = pdf.internal.pageSize.getHeight(); // 297 mm

    // pageH_px MUST perfectly match the A4_PX constant used by PagedView
    // multiplied by the pixelRatio to prevent sub-pixel drift across multiple pages
    const pageH_px = A4_PAGE_HEIGHT_PX * pixelRatio;
    const totalPages = Math.ceil(naturalH / pageH_px);

    for (let page = 0; page < totalPages; page++) {
      if (page > 0) pdf.addPage();

      const srcY = page * pageH_px;
      const srcH = Math.min(pageH_px, naturalH - srcY);

      const canvas = document.createElement('canvas');
      canvas.width = naturalW;
      canvas.height = pageH_px;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, naturalW, pageH_px);
      ctx.drawImage(img, 0, srcY, naturalW, srcH, 0, 0, naturalW, srcH);

      pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pageW_mm, pageH_mm);
      onStatus?.(`Rendering page ${page + 1} of ${totalPages}…`);
    }

    pdf.save(filename);
  } finally {
    // ── 5. Restore transform and hidden elements ──────────────────────────────
    element.style.transform = prevTransform;
    element.style.transformOrigin = prevTransformOrigin;
    hidden.forEach(({ el, prev }) => { el.style.visibility = prev; });
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
