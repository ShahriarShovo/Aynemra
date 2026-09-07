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
}

export default function PagedEditorShell({
  children,
  canvasSelector = '.canvas-container, .t1-canvas-container, .t7-canvas-container',
  className = '',
  showGaps = true,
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
      const breakables = Array.from(canvas.querySelectorAll('[data-page-breakable]')) as HTMLElement[];
      const canvasTop = canvas.getBoundingClientRect().top;

      const PAGE_TOP_MARGIN = 32;
      const PAGE_BOTTOM_MARGIN = 32;

      breakables.forEach((el) => {
        const rectEl = el.getBoundingClientRect();
        
        // Determine the current scale factor of this element to un-scale coordinates
        const unscaledHeight = el.offsetHeight;
        const scale = unscaledHeight ? (rectEl.height / unscaledHeight) : 1;
        
        // This is the absolute visual top of the element relative to the canvas, in unscaled space
        const unscaledTop = (rectEl.top - canvasTop) / scale;
        
        const intendedPushPx = parseFloat(el.dataset.pushAmount || '0');
        const naturalTop = unscaledTop - intendedPushPx;

        const pageIndex = Math.floor(naturalTop / A4_PX);
        const pageTop = pageIndex * A4_PX;
        const usableEnd = pageTop + A4_PX - PAGE_BOTTOM_MARGIN;
        const nextPageUsableStart = (pageIndex + 1) * A4_PX + PAGE_TOP_MARGIN;

        let newPush = 0;
        if (unscaledHeight <= (A4_PX - PAGE_TOP_MARGIN - PAGE_BOTTOM_MARGIN)) {
          if (naturalTop + unscaledHeight > usableEnd) {
            newPush = nextPageUsableStart - naturalTop;
          } else if (pageIndex > 0 && naturalTop < pageTop + PAGE_TOP_MARGIN) {
            newPush = pageTop + PAGE_TOP_MARGIN - naturalTop;
          }
        }

        newPush = Math.max(0, newPush);

        if (Math.abs(newPush - intendedPushPx) > 1) {
          el.dataset.pushAmount = newPush.toString();
          if (newPush === 0) {
            el.style.marginTop = '';
          } else {
            // Apply new push and verify if margin collapse ate some of it
            el.style.marginTop = '';
            const beforeTop = (el.getBoundingClientRect().top - canvasTop) / scale;
            el.style.marginTop = `${newPush}px`;
            const afterTop = (el.getBoundingClientRect().top - canvasTop) / scale;
            
            const actualPush = afterTop - beforeTop;
            if (actualPush < newPush) {
              el.style.marginTop = `${newPush + (newPush - actualPush)}px`;
            }
          }
        }
      });

      // Get unscaled height of the actual content to set page count
      const innerCanvas = canvas.querySelector('.t1-inner-canvas, .t2-inner-canvas') || canvas;
      const h = (innerCanvas as HTMLElement).offsetHeight || canvas.scrollHeight;
      
      if (h < 100) return;
      setCanvasH(h);
      setPageCount(Math.max(1, Math.ceil(h / A4_PX)));
    };

    const ro = new ResizeObserver(update);
    ro.observe(wrapper);
    update();
    return () => ro.disconnect();
  }, [canvasSelector]);

  // Extra bottom padding to round up to the next full A4 page
  const remainder = canvasH % A4_PX;
  const bottomPad = remainder === 0 ? 0 : A4_PX - remainder;

  return (
    <div
      ref={wrapperRef}
      className={`relative ${className}`}
      style={{ paddingBottom: bottomPad }}
    >
      {children}

      {/* Visual Page Gaps */}
      {showGaps && Array.from({ length: Math.max(0, pageCount - 1) }).map((_, i) => (
        <div
          key={`gap-${i}`}
          data-page-break-line="true"
          className="absolute left-0 w-full pointer-events-none z-50 flex items-center justify-center pdf-hide"
          style={{
            top: `${(i + 1) * A4_PX}px`,
            height: '24px',
            marginTop: '-12px',
          }}
        >
          <div className="absolute inset-0 w-full border-b-2 border-dashed border-red-400 opacity-60 pointer-events-none" style={{ top: '11px' }}></div>
          <div className="absolute right-4 bg-red-50 text-red-500 text-[10px] font-bold px-2 py-0.5 rounded shadow-sm border border-red-200 pointer-events-none z-10 uppercase tracking-widest">
            Page {i + 2} Break
          </div>
        </div>
      ))}
    </div>
  );
}
