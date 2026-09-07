/**
 * Shared PDF export utility.
 * Captures an HTMLElement and generates a multi-page A4 PDF,
 * where each page is exactly 794 × 1123 px of content.
 */

// A4 at 794px canvas width → 1123 px height  (794 × 297/210)
export const A4_PAGE_HEIGHT_PX = Math.round(794 * (297 / 210)); // 1123

export async function exportToPdf(
  element: HTMLElement,
  filename: string,
  onStatus?: (msg: string) => void,
): Promise<void> {
  const { toPng } = await import('html-to-image');
  const { jsPDF } = await import('jspdf');

  // Capture the full element. Use pixelRatio:2 for sharpness.
  // We use PNG to avoid JPEG artifacts at page cut boundaries.
  const dataUrl = await toPng(element, {
    pixelRatio: 2,
    backgroundColor: '#ffffff',
    // Ensure we capture the full scrollable height
    height: element.scrollHeight,
    style: {
      // Remove any CSS transforms that would affect capture dimensions
      transform: 'none',
      transformOrigin: 'top left',
    },
  });

  // Load the image to get natural dimensions
  const img = await loadImage(dataUrl);
  const naturalW = img.naturalWidth;
  const naturalH = img.naturalHeight;

  // A4 page in mm
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW_mm = pdf.internal.pageSize.getWidth();   // 210 mm
  const pageH_mm = pdf.internal.pageSize.getHeight();  // 297 mm

  // How many source pixels correspond to one A4 page height?
  // The source image width = element.offsetWidth * pixelRatio
  // One A4 page height in pixels = (naturalW / 210) * 297
  const pageH_px = Math.round((naturalW / pageW_mm) * pageH_mm);

  const totalPages = Math.ceil(naturalH / pageH_px);

  for (let page = 0; page < totalPages; page++) {
    if (page > 0) pdf.addPage();

    const srcY = page * pageH_px;
    const srcH = Math.min(pageH_px, naturalH - srcY);

    // Draw only the slice for this page onto a temp canvas
    const canvas = document.createElement('canvas');
    canvas.width = naturalW;
    canvas.height = pageH_px; // always full page height (white-filled for last page)
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, srcY, naturalW, srcH, 0, 0, naturalW, srcH);

    const sliceDataUrl = canvas.toDataURL('image/jpeg', 0.92);
    pdf.addImage(sliceDataUrl, 'JPEG', 0, 0, pageW_mm, pageH_mm);

    onStatus?.(`Rendering page ${page + 1} of ${totalPages}…`);
  }

  pdf.save(filename);
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}
