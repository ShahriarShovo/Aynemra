'use client';
import React, { useEffect, useRef, useState } from 'react';
import ResumeCanvasT1 from '../../1/components/ResumeCanvasT1';
import { T1ResumeData, T1DesignSettings } from '../../1/types';
import PagedEditorShell from '../../template-3/components/PagedView';

const A4_PX = Math.round(794 * (297 / 210)); // ≈ 1123 px

interface Props {
  isOpen: boolean;
  onClose: () => void;
  data: T1ResumeData;
  designSettings: T1DesignSettings;
}

export default function PreviewModalT1({ isOpen, onClose, data, designSettings }: Props) {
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

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) { setPageCount(1); return; }
    const el = measureRef.current;
    if (!el) return;
    const update = () => {
      const canvas = el.querySelector('.t1-canvas-container') as HTMLElement | null;
      const h = canvas ? canvas.scrollHeight : el.scrollHeight;
      if (h > 200) setPageCount(Math.max(1, Math.ceil(h / A4_PX)));
    };
    const ro = new ResizeObserver(update);
    ro.observe(el);
    update();
    return () => ro.disconnect();
  }, [isOpen, data, designSettings]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] print:hidden"
      style={{ background: 'rgba(30,27,46,0.94)', overflowY: 'auto' }}
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="fixed right-6 top-6 z-[110] w-10 h-10 rounded-full flex items-center justify-center text-xl font-light shadow-lg hover:scale-105 transition-all"
        style={{ background: '#6B5EE1', color: '#fff' }}
      >✕</button>

      {pageCount > 1 && (
        <div
          className="fixed left-1/2 -translate-x-1/2 top-5 z-[110] text-xs font-medium px-4 py-1.5 rounded-full pointer-events-none"
          style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', backdropFilter: 'blur(6px)', border: '1px solid rgba(255,255,255,0.2)' }}
        >
          {pageCount} pages
        </div>
      )}

      {/* Off-screen measuring canvas */}
      <div
        ref={measureRef}
        style={{ position: 'fixed', top: 0, left: '-900px', width: 794, visibility: 'hidden', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <PagedEditorShell canvasSelector=".t1-canvas-container" showGaps={false}>
          <ResumeCanvasT1 data={data} onChange={() => {}} designSettings={designSettings} isPreviewMode={true} />
        </PagedEditorShell>
      </div>

      {/* Pages */}
      <div
        className="flex flex-col items-center gap-6 py-16 px-4"
        style={{ minHeight: '100%', transform: `scale(${scale})`, transformOrigin: 'top center' }}
        onClick={e => e.stopPropagation()}
      >
        {Array.from({ length: pageCount }, (_, pageIdx) => (
          <div
            key={pageIdx}
            className="flex-shrink-0"
            style={{
              width: 794,
              height: A4_PX,
              overflow: 'hidden',
              position: 'relative',
              borderRadius: 3,
              boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
              background: '#fff',
            }}
          >
            <div style={{ position: 'absolute', top: 8, right: 12, zIndex: 10, fontSize: 10, fontWeight: 600, color: 'rgba(0,0,0,0.25)', pointerEvents: 'none', userSelect: 'none' }}>
              {pageIdx + 1} / {pageCount}
            </div>
            <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', transform: `translateY(-${pageIdx * A4_PX}px)` }}>
              <PagedEditorShell canvasSelector=".t1-canvas-container" showGaps={false}>
                <ResumeCanvasT1 data={data} onChange={() => {}} designSettings={designSettings} isPreviewMode={true} />
              </PagedEditorShell>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
