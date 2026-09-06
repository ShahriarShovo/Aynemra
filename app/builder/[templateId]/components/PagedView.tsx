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
}

export default function PagedEditorShell({
  children,
  canvasSelector = '.canvas-container, .t1-canvas-container, .t7-canvas-container',
  className = '',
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
      const PAGE_TOP_MARGIN = 32;
      const PAGE_BOTTOM_MARGIN = 32;

      breakables.forEach(el => {
        // Read intended push from dataset (defaults to 0)
        const intendedPush = parseFloat(el.dataset.pushAmount || '0');
        const currentCanvasTop = canvas.getBoundingClientRect().top;
        const rect = el.getBoundingClientRect();
        
        // Compute current top relative to canvas
        const currentTop = rect.top - currentCanvasTop;
        
        // Compute natural top (where it would be without any push)
        const naturalTop = currentTop - intendedPush;
        const height = rect.height;

        let idealTop = naturalTop;
        const usableHeight = A4_PX - PAGE_TOP_MARGIN - PAGE_BOTTOM_MARGIN;
        
        if (height > usableHeight) {
            const pageIndex = Math.floor(naturalTop / A4_PX);
            idealTop = Math.max(naturalTop, pageIndex * A4_PX + (pageIndex === 0 ? 0 : PAGE_TOP_MARGIN));
        } else {
            const pageIndex = Math.floor(naturalTop / A4_PX);
            const pageTop = pageIndex * A4_PX;
            const usableStart = pageTop + PAGE_TOP_MARGIN;
            const usableEnd = pageTop + A4_PX - PAGE_BOTTOM_MARGIN;

            if (pageIndex > 0 && naturalTop < usableStart) {
               idealTop = usableStart;
            } else if (naturalTop + height > usableEnd) {
               idealTop = (pageIndex + 1) * A4_PX + PAGE_TOP_MARGIN;
            }
        }

        const newPush = idealTop - naturalTop;

        // Apply only if the intended push changed
        if (Math.abs(intendedPush - newPush) > 1) {
          el.dataset.pushAmount = newPush.toString();
          
          if (newPush === 0) {
             el.style.marginTop = '';
          } else {
             // Overcome margin collapse:
             // 1. Reset margin to CSS default and measure true base top
             el.style.marginTop = '';
             const baseTop = el.getBoundingClientRect().top - canvas.getBoundingClientRect().top;
             
             // 2. Set ideal push
             el.style.marginTop = `${newPush}px`;
             
             // 3. Measure actual shift
             const movedTop = el.getBoundingClientRect().top - canvas.getBoundingClientRect().top;
             const actualPush = movedTop - baseTop;
             
             // 4. Compensate for collapse deficit
             if (actualPush < newPush) {
               const deficit = newPush - actualPush;
               el.style.marginTop = `${newPush + deficit}px`;
             }
          }
        }
      });
      // ---------------------------------

      // offsetHeight gives the rendered (zoom-adjusted) pixel height
      const h = canvas.offsetHeight || canvas.scrollHeight;
      if (h < 100) return; // not rendered yet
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

  // Positions of the GAP strips (one between each pair of pages)
  const gapPositions = Array.from({ length: pageCount - 1 }, (_, i) =>
    A4_PX * (i + 1)
  );

  return (
    <div
      ref={wrapperRef}
      className={`relative ${className}`}
      style={{ paddingBottom: bottomPad }}
    >
      {children}

      {/* Page gap strips — absolutely positioned, pointer-events:none */}
      {gapPositions.map((top, i) => (
        <div
          key={i}
          className="absolute inset-x-0 pointer-events-none select-none"
          style={{ top, height: GAP_PX, zIndex: 48 }}
        >
          {/* Page break indicator line */}
          <div
            style={{
              position: 'absolute',
              inset: 'auto 0 auto 0',
              top: 0,
              borderTop: '2px dashed rgba(239, 68, 68, 0.6)', // red-500
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'flex-end',
              paddingRight: 10,
            }}
          >
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: 'rgba(239, 68, 68, 0.8)',
                letterSpacing: '0.05em',
                textTransform: 'uppercase',
                userSelect: 'none',
                background: 'rgba(255, 255, 255, 0.9)',
                padding: '2px 6px',
                borderRadius: '4px',
                transform: 'translateY(-50%)',
                boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
              }}
            >
              Page {i + 2} Break
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
