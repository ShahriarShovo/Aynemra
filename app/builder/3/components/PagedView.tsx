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
      const breakables = Array.from(canvas.querySelectorAll('[data-page-breakable]')) as HTMLElement[];
      
      const rectCanvas = canvas.getBoundingClientRect();
      const wrapperScale = rectCanvas.width / 794;
      const cssScale = (canvas.offsetWidth || 794) / 794;

      const PAGE_TOP_MARGIN = 32;
      const PAGE_BOTTOM_MARGIN = 32;

      breakables.forEach((el) => {
        const rectEl = el.getBoundingClientRect();
        
        // Container coordinates
        const containerCurrentTop = (rectEl.top - rectCanvas.top) / wrapperScale;
        
        const intendedPushCss = parseFloat(el.dataset.pushAmount || '0');
        const intendedPushContainer = intendedPushCss / cssScale;
        
        const containerNaturalTop = containerCurrentTop - intendedPushContainer;
        const containerHeight = rectEl.height / wrapperScale;

        let containerIdealTop = containerNaturalTop;
        const usableHeight = A4_PX - PAGE_TOP_MARGIN - PAGE_BOTTOM_MARGIN;
        
        if (containerHeight > usableHeight) {
            const pageIndex = Math.floor(containerNaturalTop / A4_PX);
            containerIdealTop = Math.max(containerNaturalTop, pageIndex * A4_PX + (pageIndex === 0 ? 0 : PAGE_TOP_MARGIN));
        } else {
            const pageIndex = Math.floor(containerNaturalTop / A4_PX);
            const pageTop = pageIndex * A4_PX;
            const usableStart = pageTop + PAGE_TOP_MARGIN;
            const usableEnd = pageTop + A4_PX - PAGE_BOTTOM_MARGIN;

            if (pageIndex > 0 && containerNaturalTop < usableStart) {
               containerIdealTop = usableStart;
            } else if (containerNaturalTop + containerHeight > usableEnd) {
               containerIdealTop = (pageIndex + 1) * A4_PX + PAGE_TOP_MARGIN;
            }
        }

        const newPushContainer = Math.max(0, containerIdealTop - containerNaturalTop);
        const newPushCss = newPushContainer * cssScale;

        // If it changed, apply it
        if (Math.abs(newPushCss - intendedPushCss) > 1) {
           el.dataset.pushAmount = newPushCss.toString();
           
           if (newPushCss === 0) {
              el.style.marginTop = '';
           } else {
              // Overcome margin collapse:
              el.style.marginTop = '';
              const baseContainerTop = (el.getBoundingClientRect().top - canvas.getBoundingClientRect().top) / wrapperScale;
              
              el.style.marginTop = `${newPushCss}px`;
              
              const movedContainerTop = (el.getBoundingClientRect().top - canvas.getBoundingClientRect().top) / wrapperScale;
              const actualPushContainer = movedContainerTop - baseContainerTop;
              
              if (actualPushContainer < newPushContainer) {
                const deficitContainer = newPushContainer - actualPushContainer;
                el.style.marginTop = `${(newPushContainer + deficitContainer) * cssScale}px`;
              }
           }
        }
      });
      // ---------------------------------

      // Temporarily reset canvas height to measure true natural content height
      const originalMinHeight = canvas.style.minHeight;
      canvas.style.minHeight = '0px';
      
      // offsetHeight gives the rendered (zoom-adjusted) pixel height
      const h = canvas.offsetHeight || canvas.scrollHeight;
      
      if (h < 100) {
        canvas.style.minHeight = originalMinHeight;
        return; // not rendered yet
      }

      // Add a 60px tolerance so editor UI buttons (like + Add Section) don't trigger a massive empty next page
      const newPageCount = Math.max(1, Math.ceil((h - 60) / A4_PX));
      setCanvasH(h);
      setPageCount(newPageCount);

      // Restore forced height so it stretches to fill the A4 pages
      // This pushes the footer to the absolute bottom and stretches sidebar colors
      canvas.style.minHeight = `${newPageCount * A4_PX}px`;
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
      style={{ height: `${pageCount * A4_PX}px`, overflow: 'visible' }}
    >
      {children}

      {/* Visual Page Gaps */}
      {showGaps && Array.from({ length: Math.max(0, pageCount - 1) }).map((_, i) => (
        <div
          key={`gap-${i}`}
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
