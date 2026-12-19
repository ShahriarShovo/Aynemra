'use client';
/**
 * PreviewModal — A4-paginated preview
 * ─────────────────────────────────────────────────────────────────────────────
 * • Renders an off-screen (invisible) canvas to measure the full content height.
 * • Displays N independent A4 page boxes, each showing a 1123 px slice of the
 *   canvas via overflow:hidden + translateY  — identical to how PDF viewers
 *   work.
 * • Each page canvas is read-only (isPreviewMode = true).
 */

'use client';
import React, { useEffect, useRef, useState } from 'react';
import ResumeCanvas from './ResumeCanvas';
import { ResumeData } from '../types';
import PagedEditorShell from './PagedView';

const A4_PX = Math.round(794 * (297 / 210)); // ≈ 1123 px

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ResumeData;
  sectionOrder: string[];
}

export default function PreviewModal({ isOpen, onClose, data, sectionOrder }: PreviewModalProps) {
  const measureRef = useRef<HTMLDivElement>(null);
  const [pageCount, setPageCount] = useState(1);
  const [scale, setScale] = useState(1);

  // Responsive scale
  useEffect(() => {
    const handleResize = () => {
      const available = window.innerWidth - 32; // 16px padding on each side
      setScale(Math.min(1, available / 794));
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Scroll lock
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Measure canvas height whenever the modal opens or data changes
  // Measure canvas height whenever the modal opens or data changes
  useEffect(() => {
    if (!isOpen) return;

    const el = measureRef.current;
    if (!el) return;

    const update = () => {
      const canvas = el.querySelector(
        '.canvas-container'
      ) as HTMLElement | null;

      const h = canvas ? canvas.scrollHeight : el.scrollHeight;

      if (h > 200) {
        setPageCount(Math.max(1, Math.ceil(h / A4_PX)));
      }
    };

    const ro = new ResizeObserver(update);

    ro.observe(el);

    return () => ro.disconnect();
  }, [isOpen, data, sectionOrder]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] print:hidden"
      style={{ background: 'rgba(30,27,46,0.94)', overflowY: 'auto' }}
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="fixed right-6 top-6 z-[110] w-10 h-10 rounded-full flex items-center justify-center text-xl font-light shadow-lg hover:scale-105 transition-all"
        style={{ background: '#6B5EE1', color: '#fff' }}
      >
        ✕
      </button>

      {/* Page count badge */}
      {pageCount > 1 && (
        <div
          className="fixed left-1/2 -translate-x-1/2 top-5 z-[110] text-xs font-medium px-4 py-1.5 rounded-full pointer-events-none"
          style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', backdropFilter: 'blur(6px)', border: '1px solid rgba(255,255,255,0.2)' }}
        >
          {pageCount} {pageCount === 1 ? 'page' : 'pages'}
        </div>
      )}

      {/* Pages Container - Single Canvas with Visual Gaps */}
      <div
        ref={measureRef}
        className="flex flex-col items-center py-16 px-4"
        style={{ minHeight: '100%', transform: `scale(${scale})`, transformOrigin: 'top center' }}
        onClick={e => e.stopPropagation()}
      >
        <div
          style={{
            position: 'relative',
            width: 794,
            height: Math.max(1, pageCount) * A4_PX,
            background: '#fff',
            boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
            borderRadius: 3,
            overflow: 'hidden' // hide the canvas extending beyond the pages
          }}
        >
          {/* Render the canvas exactly once */}
          <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', zIndex: 1 }}>
            <PagedEditorShell canvasSelector=".canvas-container" showGaps={false}>
              <ResumeCanvas
                data={data}
                sectionOrder={sectionOrder}
                activeSection={null}
                onSectionClick={() => { }}
                onChange={() => { }}
                onSectionsChange={() => { }}
                isAtsMode={true}
                isPreviewMode={true}
              />
            </PagedEditorShell>
          </div>

          {/* Visual Gaps to simulate separate pages */}
          {Array.from({ length: Math.max(0, pageCount - 1) }).map((_, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                top: (i + 1) * A4_PX - 12,
                left: 0,
                right: 0,
                height: 24,
                background: 'rgba(30,27,46,0.94)',
                boxShadow: 'inset 0 4px 6px -4px rgba(0,0,0,0.5), inset 0 -4px 6px -4px rgba(0,0,0,0.5)',
                zIndex: 10,
              }}
            />
          ))}

          {/* Page numbers */}
          {Array.from({ length: pageCount }).map((_, i) => (
            <div
              key={`pn-${i}`}
              style={{
                position: 'absolute',
                top: i * A4_PX + 8,
                right: 12,
                zIndex: 10,
                fontSize: 10,
                fontWeight: 600,
                color: 'rgba(0,0,0,0.25)',
                pointerEvents: 'none',
                userSelect: 'none',
              }}
            >
              {i + 1} / {pageCount}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
