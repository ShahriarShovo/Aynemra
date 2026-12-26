'use client';
/**
 * Template-2 ও Template-3-এর common A4 pagination।
 * Editor canvas, Preview modal আর PDF তিনটার page break এখান থেকেই আসে।
 */
import React, { RefObject, useEffect, useState } from 'react';

export const PAGE_H = 1123;

export interface PageConfig {
  /** canvas element-এর CSS selector */
  canvas: string;
  /** ২য় page থেকে উপরে কত px ফাঁকা থাকবে */
  top: number;
  /** প্রতি page-এর নিচে কত px ফাঁকা থাকবে */
  bottom: number;
}

export interface PageLayout {
  pageCount: number;
  /** block key => কোন page-এ (0-based) সরানো হয়েছে */
  starts: Record<string, number>;
  /** প্রতিটা page কোন y থেকে শুরু */
  boundaries: number[];
}

interface Block {
  el: HTMLElement;
  section: Element | null;
  key: string;
}

const isKeep = (el: HTMLElement) =>
  el.hasAttribute('data-keep-next') || el.hasAttribute('data-keep-with-next');

function blocksOf(canvas: HTMLElement): Block[] {
  const sections = Array.from(canvas.querySelectorAll('.sec-wrapper'));
  const count: Record<number, number> = {};
  return Array.from(canvas.querySelectorAll<HTMLElement>('[data-page-breakable]')).map((el) => {
    const section = el.closest('.sec-wrapper');
    const s = section ? sections.indexOf(section) : -1;
    let id = el.dataset.entryId;
    if (!id) {
      count[s] = (count[s] ?? 0) + 1;
      id = `#${count[s]}`;
    }
    return { el, section, key: `${s}:${id}` };
  });
}

// zoom (transform: scale) থাকলেও আসল layout px দেয়
function topOf(el: HTMLElement, canvas: HTMLElement) {
  const c = canvas.getBoundingClientRect();
  const scale = c.width / canvas.offsetWidth || 1;
  return (el.getBoundingClientRect().top - c.top) / scale;
}

function reset(canvas: HTMLElement) {
  canvas.querySelectorAll<HTMLElement>('[data-pushed]').forEach((el) => {
    el.style.marginTop = el.dataset.pushed ?? '';
    delete el.dataset.pushed;
  });
  canvas.style.minHeight = '0px';
}

function moveTo(el: HTMLElement, canvas: HTMLElement, target: number) {
  if (el.dataset.pushed === undefined) el.dataset.pushed = el.style.marginTop;
  el.style.transition = 'none'; // transition থাকলে মাপ ভুল আসে
  // margin collapse থাকলে কয়েক ধাপে ঠিক জায়গায় পৌঁছায়
  for (let i = 0; i < 6; i++) {
    const diff = target - topOf(el, canvas);
    if (Math.abs(diff) <= 0.5) return;
    const current = parseFloat(getComputedStyle(el).marginTop) || 0;
    el.style.marginTop = `${current + diff}px`;
  }
}

/** Preview/PDF canvas-এ page break বসায় */
export function paginate(canvas: HTMLElement, config: PageConfig): PageLayout {
  reset(canvas);
  const blocks = blocksOf(canvas);
  const usable = PAGE_H - config.top - config.bottom;
  const starts: Record<string, number> = {};

  let i = 0;
  while (i < blocks.length) {
    const first = blocks[i];
    const top = topOf(first.el, canvas);

    // grid-এর একই সারির block গুলো একসাথে সরবে
    let end = i + 1;
    while (
      end < blocks.length &&
      blocks[end].el.parentElement === first.el.parentElement &&
      Math.abs(topOf(blocks[end].el, canvas) - top) < 2
    ) end++;
    const row = blocks.slice(i, end);
    i = end;

    const height = Math.max(...row.map((b) => b.el.offsetHeight));
    if (height === 0 || height > usable) continue; // এক page-এর চেয়ে বড় block সরিয়ে লাভ নেই

    // heading যেন page-এর নিচে একা পড়ে না থাকে
    let need = height;
    let j = end - 1;
    while (isKeep(blocks[j].el) && j + 1 < blocks.length && blocks[j + 1].section === first.section) j++;
    if (j >= end) {
      const lastTop = topOf(blocks[j].el, canvas);
      const chain = lastTop + blocks[j].el.offsetHeight - top;
      need = chain <= usable ? chain : Math.min(usable, lastTop - top + 40);
    }

    const page = Math.floor((top + 0.5) / PAGE_H);
    const pageTop = page * PAGE_H;
    let target = -1;
    if (top + need > pageTop + PAGE_H - config.bottom + 0.5) target = page + 1;
    else if (page > 0 && top < pageTop + config.top - 0.5) target = page;
    if (target < 0) continue;

    row.forEach((b) => {
      moveTo(b.el, canvas, target * PAGE_H + config.top);
      starts[b.key] = target;
    });
  }

  const contentBottom = Math.max(0, ...blocks.map((b) => topOf(b.el, canvas) + b.el.offsetHeight));
  const pageCount = Math.max(
    1,
    Math.floor((contentBottom - 1) / PAGE_H) + 1,
    Math.ceil((canvas.offsetHeight - config.bottom) / PAGE_H),
  );
  canvas.style.minHeight = `${pageCount * PAGE_H}px`;

  return { pageCount, starts, boundaries: Array.from({ length: pageCount }, (_, p) => p * PAGE_H) };
}

/**
 * Editor canvas নিজে সিদ্ধান্ত নেয় না; preview canvas-এর সিদ্ধান্ত কপি করে।
 * Editor-এ কোনো অংশ preview-এর চেয়ে লম্বা হলেও লেখা ঢাকা পড়বে না,
 * page break-টা একটু নিচে সরে যাবে।
 */
export function mirrorPageLayout(layout: PageLayout, editor: HTMLElement, config: PageConfig): PageLayout {
  reset(editor);
  const blocks = blocksOf(editor);
  const boundaries = [0];

  blocks.forEach((block, index) => {
    const page = layout.starts[block.key];
    if (page === undefined) return;

    while (boundaries.length <= page) {
      let next = boundaries[boundaries.length - 1] + PAGE_H;
      if (boundaries.length === page) {
        for (let k = 0; k < index; k++) {
          const prev = blocks[k].el;
          if (!prev.contains(block.el)) {
            next = Math.max(next, topOf(prev, editor) + prev.offsetHeight + 24);
          }
        }
      }
      boundaries.push(next);
    }

    const target = boundaries[page] + config.top;
    if (topOf(block.el, editor) < target) moveTo(block.el, editor, target);
  });

  while (boundaries.length < layout.pageCount) boundaries.push(boundaries[boundaries.length - 1] + PAGE_H);
  editor.style.minHeight = `${boundaries[boundaries.length - 1] + PAGE_H}px`;

  return { ...layout, pageCount: boundaries.length, boundaries };
}

export async function waitForAssets(root: HTMLElement) {
  try {
    await document.fonts.ready;
  } catch {}
  await Promise.all(Array.from(root.querySelectorAll('img')).map((img) => img.decode().catch(() => {})));
}

/** data / design বদলালে editor-এর page break আবার হিসাব করে */
export function usePageSync(
  editorRef: RefObject<HTMLDivElement | null>,
  sourceRef: RefObject<HTMLDivElement | null>,
  config: PageConfig,
  data: unknown,
  design: unknown,
  order?: unknown,
  labels?: unknown,
) {
  const [layout, setLayout] = useState<PageLayout | null>(null);

  useEffect(() => {
    let frame = 0;
    let cancelled = false;

    const run = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const wrapper = editorRef.current;
        const editor = wrapper?.querySelector<HTMLElement>(config.canvas);
        const source = sourceRef.current?.querySelector<HTMLElement>(config.canvas);
        if (cancelled || !wrapper || !editor || !source) return;

        const decided = paginate(source, config);
        // মাপার সময় scroll যেন লাফ না দেয়
        wrapper.style.minHeight = `${wrapper.offsetHeight}px`;
        const next = mirrorPageLayout(decided, editor, config);
        wrapper.style.minHeight = '';
        setLayout(next);
      });
    };

    run();
    document.fonts.ready.then(run);
    document.fonts.addEventListener('loadingdone', run);

    const nodes = [editorRef.current, sourceRef.current];
    nodes.forEach((n) => n?.addEventListener('load', run, true));

    // entry select করলে বা নতুন কিছু যোগ হলে DOM বদলায়
    const observer = new MutationObserver(run);
    nodes.forEach((n) => n && observer.observe(n, { childList: true, subtree: true }));

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone', run);
      nodes.forEach((n) => n?.removeEventListener('load', run, true));
    };
  }, [editorRef, sourceRef, config, data, design, order, labels]);

  return layout;
}

/** শুধু editor canvas-এর উপর বসে; কোনো জায়গা দখল করে না */
export function PageOverlays({ layout, config, branding, gapColor = '#F5F5F5' }: {
  layout: PageLayout | null;
  config: PageConfig;
  /** page-এর নিচের branding-এর HTML; off থাকলে null */
  branding?: string | null;
  gapColor?: string;
}) {
  const boundaries = layout?.boundaries ?? [0];
  const total = boundaries.length;

  return (
    <>
      {boundaries.map((start, i) => {
        const end = boundaries[i + 1] ?? start + PAGE_H;
        const isLast = i === total - 1;
        return (
          <React.Fragment key={i}>
            <div
              className="absolute left-0 right-0 pointer-events-none z-[90] border-t border-dashed border-rose-300"
              style={{ top: end - config.bottom }}
            >
              <span className="absolute right-2 top-0.5 text-[9px] text-rose-400">Page {i + 1} limit</span>
            </div>

            {branding && (
              <div
                className="absolute left-0 right-0 pointer-events-none z-[95]"
                style={{ top: start, height: end - start - (isLast ? 0 : 12) }}
                dangerouslySetInnerHTML={{ __html: branding }}
              />
            )}

            {!isLast && (
              <div
                className="absolute left-0 w-full flex items-center justify-center pointer-events-none z-[100]"
                style={{
                  top: end - 12,
                  height: 24,
                  backgroundColor: gapColor,
                  boxShadow: 'inset 0 4px 6px -4px rgba(0,0,0,0.1), inset 0 -4px 6px -4px rgba(0,0,0,0.1)',
                }}
              >
                <span className="text-[10px] font-bold uppercase tracking-widest text-gray-400">
                  Page {i + 1} / {total}
                </span>
              </div>
            )}
          </React.Fragment>
        );
      })}
    </>
  );
}
