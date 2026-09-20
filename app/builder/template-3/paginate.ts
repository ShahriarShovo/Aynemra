import { A4_H, PAGE_TOP_PAD, PAGE_BOTTOM_PAD } from './a4';

// How much slack the paginator adds on top of PAGE_BOTTOM_PAD to absorb
// html-to-image's metric expansion. Exported so the rasterizer can mask
// the same zone the paginator reserves.
export const HTML_TO_IMAGE_EXPANSION_BUFFER = 24;

export function computePageBreaks(container: HTMLElement): number[] {
  const containerTop = container.getBoundingClientRect().top;

  // Clean up any previously applied pushes before measuring
  const breakables = Array.from(container.querySelectorAll<HTMLElement>('[data-page-breakable]'));
  for (const el of breakables) {
    el.style.marginTop = '';
  }

  let totalH = container.scrollHeight;
  if (totalH <= A4_H) return [0];

  // We must calculate pushes sequentially since pushing one element down pushes EVERYTHING below it down!
  for (let i = 0; i < breakables.length; i++) {
    const el = breakables[i];
    const r = el.getBoundingClientRect();
    let bottom = r.bottom;

    if (el.hasAttribute('data-keep-with-next') && i + 1 < breakables.length) {
      const thisWrapper = el.closest('.sec-wrapper');
      const nextWrapper = breakables[i + 1].closest('.sec-wrapper');
      if (thisWrapper === nextWrapper) {
        const nextR = breakables[i + 1].getBoundingClientRect();
        bottom = nextR.bottom;
      }
    }

    const naturalTop = r.top - containerTop;
    const elHeight = bottom - r.top;

    const pageIndex = Math.floor(naturalTop / A4_H);
    const pageTop = pageIndex * A4_H;
    const pageBottom = pageTop + A4_H;
    
    // The usable area on the current page
    // We break aggressively to absorb html-to-image font metric expansion
    const usableEnd = pageBottom - PAGE_BOTTOM_PAD - HTML_TO_IMAGE_EXPANSION_BUFFER;
    const nextPageUsableStart = (pageIndex + 1) * A4_H + PAGE_TOP_PAD;

    let newPush = 0;
    
    // Only push if the element itself is smaller than a full usable page.
    if (elHeight <= (A4_H - PAGE_TOP_PAD - PAGE_BOTTOM_PAD)) {
      if (naturalTop + elHeight > usableEnd) {
        // Cut at the bottom! Push to the NEXT page.
        newPush = nextPageUsableStart - naturalTop;
      } else if (pageIndex > 0 && naturalTop < pageTop + PAGE_TOP_PAD) {
        // Starts in the top margin of a non-first page! Push down to the usable area.
        newPush = (pageTop + PAGE_TOP_PAD) - naturalTop;
      }
    }

    if (newPush > 1) {
      el.style.marginTop = `${newPush}px`;
    }
  }

  const finalH = container.scrollHeight;
  const numPages = Math.max(1, Math.ceil(finalH / A4_H));
  
  const starts = [];
  for (let i = 0; i < numPages; i++) {
    starts.push(i * A4_H);
  }

  

  return starts;
}
