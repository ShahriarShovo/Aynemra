/**
 * Template-1 local pagination layout.
 * Mirrors the algorithm used by PagedEditorShell so PDF export produces
 * identical page boundaries to what the preview modal shows.
 *
 * Mutates the canvas in place:
 *   - Pushes straddling [data-page-breakable] blocks to the next page via marginTop
 *   - Locks canvas minHeight to a multiple of A4_PX
 * Returns the resulting page count.
 */
export const A4_PX = Math.round(794 * (297 / 210)); // ≈ 1123
const PAGE_TOP_MARGIN = 80;
const PAGE_BOTTOM_MARGIN = 80;

export function applyPageLayout(canvas: HTMLElement): number {
  const breakables = Array.from(
    canvas.querySelectorAll('[data-page-breakable]')
  ) as HTMLElement[];

  const getOffsetTop = (el: HTMLElement): number => {
    let top = 0;
    let cur: HTMLElement | null = el;
    while (cur && cur !== canvas) {
      top += cur.offsetTop;
      cur = cur.offsetParent as HTMLElement | null;
    }
    return top;
  };

  breakables.forEach((el) => {
    const intendedPushPx = parseFloat(el.dataset.pushAmount || '0');
    const elHeight = el.offsetHeight;

    // Temporarily clear our own marginTop to get the natural position
    const prevMargin = el.style.marginTop;
    el.style.marginTop = '';
    const naturalTop = getOffsetTop(el);
    el.style.marginTop = prevMargin;

    const pageIndex = Math.floor(naturalTop / A4_PX);
    const pageTop = pageIndex * A4_PX;
    const usableEnd = pageTop + A4_PX - PAGE_BOTTOM_MARGIN;
    const nextPageUsableStart = (pageIndex + 1) * A4_PX + PAGE_TOP_MARGIN;

    let newPush = 0;
    if (elHeight <= (A4_PX - PAGE_TOP_MARGIN - PAGE_BOTTOM_MARGIN)) {
      if (naturalTop + elHeight > usableEnd) {
        // Would be cut at bottom — push to next page
        newPush = nextPageUsableStart - naturalTop;
      } else if (pageIndex > 0 && naturalTop < pageTop + PAGE_TOP_MARGIN) {
        // Starts too close to top of a non-first page — push down
        newPush = (pageTop + PAGE_TOP_MARGIN) - naturalTop;
      }
    }
    newPush = Math.max(0, newPush);

    if (Math.abs(newPush - intendedPushPx) > 1) {
      el.dataset.pushAmount = newPush.toString();
      el.style.marginTop = newPush > 0 ? `${newPush}px` : '';
    }
  });

  // Temporarily reset canvas height to measure true natural content height
  const originalMinHeight = canvas.style.minHeight;
  canvas.style.minHeight = '0px';
  const h = canvas.offsetHeight || canvas.scrollHeight;

  if (h < 100) {
    canvas.style.minHeight = originalMinHeight;
    return 1;
  }

  // Calculate page count with a small 40px tolerance to absorb
  // the height of editor-only UI (SectionDivider buttons, etc.)
  const pageCount = Math.max(1, Math.ceil((h - 40) / A4_PX));
  canvas.style.minHeight = `${pageCount * A4_PX}px`;
  return pageCount;
}
