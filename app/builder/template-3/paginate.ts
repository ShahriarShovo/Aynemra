import { A4_H, PAGE_TOP_PAD, PAGE_BOTTOM_PAD } from './a4';

export function computePageBreaks(container: HTMLElement): number[] {
  const containerTop = container.getBoundingClientRect().top;

  const children = Array.from(container.children) as HTMLElement[];
  let totalH = 0;
  for (const child of children) {
    const r = child.getBoundingClientRect();
    const b = r.bottom - containerTop;
    if (b > totalH) totalH = b;
  }
  totalH = Math.ceil(totalH);
  if (totalH <= A4_H) return [0];

  const blocks = Array.from(
    container.querySelectorAll<HTMLElement>('[data-page-breakable]')
  )
    .map(el => {
      const r = el.getBoundingClientRect();
      return { top: r.top - containerTop, bottom: r.bottom - containerTop };
    })
    .filter(b => b.bottom > 0 && b.top < totalH)
    .sort((a, b) => a.top - b.top);

  const starts = [0];
  let currentStart = 0;

  while (true) {
    const pageIndex = starts.length - 1;
    const usableH =
      pageIndex === 0
        ? A4_H - PAGE_BOTTOM_PAD
        : A4_H - PAGE_TOP_PAD - PAGE_BOTTOM_PAD;
    const limit = currentStart + usableH;
    if (limit >= totalH) break;

    const straddle = blocks.find(b => b.top < limit && b.bottom > limit);

    let nextStart: number;
    if (straddle && straddle.bottom - straddle.top <= usableH) {
      nextStart = straddle.top;
    } else {
      nextStart = limit;
    }
    if (nextStart <= currentStart) nextStart = currentStart + usableH;

    starts.push(nextStart);
    currentStart = nextStart;
  }
  return starts;
}