'use client';
/**
 * PagedEditorShell
 * ─────────────────────────────────────────────────────────────────────────────
 * Wraps the editor canvas and makes it look like distinct A4 pages.
 *
 * Strategy
 * ─────────
 * • The real canvas stays as one continuous, fully-interactive element.
 * • We measure its rendered height with ResizeObserver.
 * • We calculate how many A4 pages it fills (each page = 1123 px at 794 px
 *   canvas width, i.e. 794 × 297/210).
 * • We inject an invisible style rule into the page that forces the canvas
 *   container to always be a MULTIPLE of A4 height (adds padding at the
 *   bottom of the last page so it's a full sheet). This means no content
 *   is ever cut in half.
 * • Between each A4 block we draw an absolutely-positioned "gap strip" that
 *   looks like a physical gap between sheets of paper — complete with drop
 *   shadows simulating paper edges.  These strips are pointer-events:none,
 *   so they never interfere with editing.
 * • The overall wrapper gets a slightly-darker background so the white pages
 *   stand out (like a PDF viewer).
 */

import React, { useRef, useState, useEffect, ReactNode } from 'react';
import { applyPageLayout } from '../paginateLayout';
export const A4_PX = Math.round(794 * (297 / 210)); // ≈ 1123 px
const GAP_PX = 0; // we no longer use a fat gap strip, just a thin dashed line

interface PagedEditorShellProps {
  children: ReactNode;
  /** CSS class selector that targets the inner canvas, e.g. '.canvas-container' */
  canvasSelector?: string;
  /** Extra className for the outer wrapper */
  className?: string;
  /** Whether to show the physical page gap strips and red break lines */
  showGaps?: boolean;
  /** Color of the gap overlay, should match the workspace background */
  gapColor?: string;
}

export default function PagedEditorShell({
  children,
  canvasSelector = '.canvas-container, .t1-canvas-container, .t7-canvas-container',
  className = '',
  showGaps = true,
  gapColor = '#F5F5F5',
}: PagedEditorShellProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [pageCount, setPageCount] = useState(1);
  const [canvasH, setCanvasH] = useState(A4_PX);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const update = () => {
      const canvas = wrapper.querySelector(canvasSelector) as HTMLElement | null;
      if (!canvas) return;

      // --- Physical Pagination Logic ---
      // Walk breakable elements and ensure nothing starts within PAGE_TOP_MARGIN
      // px of a page boundary or is cut by a page boundary.
      //
      // We use getOffsetTopRelativeTo() — pure CSS layout coordinates unaffected
      // by CSS transform:scale or viewport scroll. This avoids the stale canvasTop
      // problem that getBoundingClientRect() suffers from when we mutate marginTop.

      // const breakables = Array.from(
      //   canvas.querySelectorAll('[data-page-breakable]')
      // ) as HTMLElement[];

      // const PAGE_TOP_MARGIN = 80;
      // const PAGE_BOTTOM_MARGIN = 80;

      // // Helper: walk offsetParent chain to get top relative to canvas (px)
      // const getOffsetTop = (el: HTMLElement): number => {
      //   let top = 0;
      //   let cur: HTMLElement | null = el;
      //   while (cur && cur !== canvas) {
      //     top += cur.offsetTop;
      //     cur = cur.offsetParent as HTMLElement | null;
      //   }
      //   return top;
      // };

      // breakables.forEach((el) => {
      //   const intendedPushPx = parseFloat(el.dataset.pushAmount || '0');

      //   // offsetHeight is never affected by CSS transform — correct layout height
      //   const elHeight = el.offsetHeight;

      //   // Temporarily clear our own marginTop to get the natural position
      //   const prevMargin = el.style.marginTop;
      //   el.style.marginTop = '';
      //   const naturalTop = getOffsetTop(el);
      //   el.style.marginTop = prevMargin;

      //   const pageIndex = Math.floor(naturalTop / A4_PX);
      //   const pageTop = pageIndex * A4_PX;
      //   const usableEnd = pageTop + A4_PX - PAGE_BOTTOM_MARGIN;
      //   const nextPageUsableStart = (pageIndex + 1) * A4_PX + PAGE_TOP_MARGIN;

      //   let newPush = 0;
      //   if (elHeight <= (A4_PX - PAGE_TOP_MARGIN - PAGE_BOTTOM_MARGIN)) {
      //     if (naturalTop + elHeight > usableEnd) {
      //       // Would be cut at bottom — push to next page
      //       newPush = nextPageUsableStart - naturalTop;
      //     } else if (pageIndex > 0 && naturalTop < pageTop + PAGE_TOP_MARGIN) {
      //       // Starts too close to top of a non-first page — push down
      //       newPush = (pageTop + PAGE_TOP_MARGIN) - naturalTop;
      //     }
      //   }

      //   newPush = Math.max(0, newPush);

      //   if (Math.abs(newPush - intendedPushPx) > 1) {
      //     el.dataset.pushAmount = newPush.toString();
      //     el.style.marginTop = newPush > 0 ? `${newPush}px` : '';
      //   }
      // });

      // // Temporarily reset canvas height to measure true natural content height
      // const originalMinHeight = canvas.style.minHeight;
      // canvas.style.minHeight = '0px';

      // // offsetHeight is NOT affected by CSS transform:scale — always gives true layout height
      // const h = canvas.offsetHeight || canvas.scrollHeight;

      // if (h < 100) {
      //   canvas.style.minHeight = originalMinHeight;
      //   return; // not rendered yet
      // }

      // // Calculate page count. We use a small 40px tolerance to absorb
      // // the height of editor-only UI (SectionDivider buttons, etc.)
      // // so they don't cause a spurious extra blank page.
      // const newPageCount = Math.max(1, Math.ceil((h - 40) / A4_PX));
      // setCanvasH(h);
      // setPageCount(newPageCount);

      // // Lock the canvas to an exact multiple of A4 height.
      // // This stretches the sidebar color to fill the bottom of the page.
      // canvas.style.minHeight = `${newPageCount * A4_PX}px`;
      const newPageCount = applyPageLayout(canvas);
      setPageCount(newPageCount);
      // Detect the visual CSS transform scale on the canvas so the wrapper
      // height matches the VISUAL height (not the CSS box height).
      // When transform: scale(0.9) is applied, the canvas visually takes 90%
      // of its CSS height, and we must shrink the wrapper to match so the
      // workspace doesn't have a huge blank gap below the canvas.
      const computed = window.getComputedStyle(canvas);
      const matrix = computed.transform;
      let visualScale = 1;
      if (matrix && matrix !== 'none') {
        const parts = matrix.match(/matrix\(([^,]+)/);
        if (parts) visualScale = parseFloat(parts[1]) || 1;
      }

      // Apply the visual height correction to the wrapper element directly
      // (we can't set state here without triggering re-render loops)
      wrapper.style.height = `${newPageCount * A4_PX * visualScale}px`;
    };

    const ro = new ResizeObserver(update);
    ro.observe(wrapper);
    update();
    return () => ro.disconnect();
  }, [canvasSelector]);

  return (
    <div
      ref={wrapperRef}
      className={`relative ${className}`}
      style={{ minHeight: `${pageCount * A4_PX}px`, overflow: 'visible' }}
    >
      {children}

      {/* Visual Page Gaps */}
      {showGaps && Array.from({ length: Math.max(0, pageCount - 1) }).map((_, i) => (
        <div
          key={`gap-${i}`}
          data-page-break-line="true"
          className="absolute left-0 w-full pointer-events-none z-[100] flex items-center justify-center pdf-hide"
          style={{
            top: `${(i + 1) * A4_PX}px`,
            height: '24px',
            marginTop: '-12px',
            backgroundColor: gapColor,
            boxShadow: 'inset 0 4px 6px -4px rgba(0,0,0,0.1), inset 0 -4px 6px -4px rgba(0,0,0,0.1)',
          }}
        >
          {/* Subtle page number indicator centered in the gap */}
          <div className="text-[10px] font-bold px-2 py-0.5 rounded pointer-events-none uppercase tracking-widest text-gray-400">
            Page {i + 1} / {pageCount}
          </div>
        </div>
      ))}
    </div>
  );
}
