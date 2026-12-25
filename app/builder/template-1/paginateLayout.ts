/**
 * Template-1 pagination — Canvas, Preview এবং PDF তিনটার জন্য একটাই উৎস।
 */
export const A4_PX = Math.round(794 * (297 / 210)); // 1123
export const PAGE_TOP_MARGIN = 80;
export const PAGE_BOTTOM_MARGIN = 80;
const USABLE = A4_PX - PAGE_TOP_MARGIN - PAGE_BOTTOM_MARGIN;
const COLUMNS = ['sidebar', 'main'] as const;
type Column = (typeof COLUMNS)[number];

export interface PageLayout {
  pageCount: number;
  /** "main:3" => ওই block কোন page-এ (0-based) সরানো হয়েছে */
  starts: Record<string, number>;
  /** প্রতি column-এ page 1-এ কত px ধরছে না */
  overflow: Record<Column, number>;
  blockCount: Record<Column, number>;
}

const blocksOf = (canvas: HTMLElement, col: Column) =>
  Array.from(canvas.querySelectorAll<HTMLElement>(`[data-col="${col}"] [data-page-breakable]`));

// zoom (transform: scale) থাকলেও আসল layout px দেয়
function topOf(el: HTMLElement, canvas: HTMLElement) {
  const c = canvas.getBoundingClientRect();
  const scale = c.width / canvas.offsetWidth || 1;
  return (el.getBoundingClientRect().top - c.top) / scale;
}

function reset(canvas: HTMLElement) {
  canvas.querySelectorAll<HTMLElement>('[data-pushed]').forEach((el) => {
    el.style.marginTop = '';
    delete el.dataset.pushed;
  });
  canvas.style.minHeight = '0px';
}

function moveTo(el: HTMLElement, canvas: HTMLElement, target: number) {
  el.dataset.pushed = '1';
  const first = target - topOf(el, canvas);
  el.style.marginTop = `${first}px`;
  // margin collapse বা class-এর নিজস্ব margin (mt-1) থাকলে সংশোধন
  const diff = target - topOf(el, canvas);
  if (Math.abs(diff) > 0.5) el.style.marginTop = `${first + diff}px`;
}

export function paginate(canvas: HTMLElement): PageLayout {
  reset(canvas);
  const layout: PageLayout = {
    pageCount: 1,
    starts: {},
    overflow: { sidebar: 0, main: 0 },
    blockCount: { sidebar: 0, main: 0 },
  };

  // push করার আগে মাপি: page 1 থেকে কতটা বাইরে
  COLUMNS.forEach((col) => {
    const blocks = blocksOf(canvas, col);
    layout.blockCount[col] = blocks.length;
    const bottom = Math.max(0, ...blocks.map((el) => topOf(el, canvas) + el.offsetHeight));
    layout.overflow[col] = Math.max(0, Math.round(bottom - (A4_PX - PAGE_BOTTOM_MARGIN)));
  });

  COLUMNS.forEach((col) => {
    const blocks = blocksOf(canvas, col);
    blocks.forEach((el, i) => {
      const height = el.offsetHeight;
      if (height > USABLE) return; // এক page-এর চেয়ে বড় block সরিয়ে লাভ নেই

      const top = topOf(el, canvas);
      let need = height;
      // heading যেন page-এর নিচে একা পড়ে না থাকে
      const next = blocks[i + 1];
      if (el.hasAttribute('data-keep-next') && next && !next.hasAttribute('data-keep-next')) {
        const withNext = topOf(next, canvas) + next.offsetHeight - top;
        if (withNext <= USABLE) need = withNext;
      }

      const page = Math.floor(top / A4_PX);
      const pageTop = page * A4_PX;
      let targetPage = -1;
      if (top + need > pageTop + A4_PX - PAGE_BOTTOM_MARGIN) targetPage = page + 1;
      else if (page > 0 && top < pageTop + PAGE_TOP_MARGIN - 0.5) targetPage = page;
      if (targetPage < 0) return;

      moveTo(el, canvas, targetPage * A4_PX + PAGE_TOP_MARGIN);
      layout.starts[`${col}:${i}`] = targetPage;
    });
  });

  // 40px tolerance: নিচের padding যেন ফাঁকা page না বানায়
  layout.pageCount = Math.max(1, Math.ceil((canvas.offsetHeight - 40) / A4_PX));
  canvas.style.minHeight = `${layout.pageCount * A4_PX}px`;
  return layout;
}

/** PreviewModal / PDF যেটা ব্যবহার করে */
export function applyPageLayout(canvas: HTMLElement): number {
  return paginate(canvas).pageCount;
}

/**
 * Editor canvas নিজে সিদ্ধান্ত নেয় না; export (preview) canvas-এর সিদ্ধান্ত কপি করে।
 */
export function mirrorPageLayout(layout: PageLayout, editor: HTMLElement) {
  reset(editor);
  COLUMNS.forEach((col) => {
    const blocks = blocksOf(editor, col);
    if (blocks.length !== layout.blockCount[col]) {
      console.warn(`[pagination] ${col}: editor ${blocks.length} block, preview ${layout.blockCount[col]}`);
    }
    blocks.forEach((el, i) => {
      const page = layout.starts[`${col}:${i}`];
      if (page === undefined) return;
      const target = page * A4_PX + PAGE_TOP_MARGIN;
      if (topOf(el, editor) < target) moveTo(el, editor, target);
    });
  });
  editor.style.minHeight = `${layout.pageCount * A4_PX}px`;
}