import { A4_H, PAGE_CUT_MARGIN } from './a4';

/**
 * Compute page start offsets (in px) for a container so that
 * [data-page-breakable] blocks are never sliced across a boundary.
 *
 * The container must contain exactly one instance of the canvas
 * and be attached to the document (so getBoundingClientRect works).
 */
export function computePageBreaks(container: HTMLElement): number[] {
  const totalH = container.scrollHeight;
  if (totalH <= A4_H) return [0];

  const containerTop = container.getBoundingClientRect().top;

  // Bottom edge of every atomic block, relative to container top
  const blocks = Array.from(
    container.querySelectorAll<HTMLElement>('[data-page-breakable]')
  )
    .map(el => {
      const r = el.getBoundingClientRect();
      return { top: r.top - containerTop, bottom: r.bottom - containerTop };
    })
    .sort((a, b) => a.top - b.top);

  const starts = [0];
  let currentStart = 0;
  
  while (true) {
    const pageIndex = starts.length - 1;
    // Page 0 natively gets top padding from canvas. Only needs bottom margin.
    // Page 1+ needs both top and bottom margin removed from usable height.
    const usableH = pageIndex === 0 ? A4_H - PAGE_CUT_MARGIN : A4_H - (2 * PAGE_CUT_MARGIN);
    const limit = currentStart + usableH;
    
    if (limit >= totalH) break;

    // Does any block straddle this y?
    const straddle = blocks.find(b => b.top < limit && b.bottom > limit);
    let nextStart = limit;

    if (straddle) {
      // Move the break up so the whole block starts on the next page
      nextStart = straddle.top;

      // Guard: if the block is taller than usable page height, we can't avoid
      // slicing it — just break at limit as a last resort.
      if (straddle.bottom - straddle.top > usableH) {
        nextStart = limit;
      }
    } else {
      // Clean gap: snap to the next block so it aligns perfectly with the top margin
      const nextBlock = blocks.find(b => b.top >= limit);
      if (nextBlock) {
        nextStart = nextBlock.top;
      } else {
        break; // no more blocks
      }
    }

    if (nextStart <= currentStart) {
      // Fallback guard to prevent infinite loops
      nextStart = currentStart + usableH;
    }

    starts.push(nextStart);
    currentStart = nextStart;
  }

  return starts;
}