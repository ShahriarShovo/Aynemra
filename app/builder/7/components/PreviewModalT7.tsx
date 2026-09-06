'use client';
import React, { useEffect, useRef, useState } from 'react';
import ResumeCanvasT7 from './ResumeCanvasT7';
import { T7ResumeData, T7DesignSettings } from '../types';

const A4_PX = Math.round(794 * (297 / 210)); // ≈ 1123 px

interface Props {
  isOpen: boolean;
  onClose: () => void;
  data: T7ResumeData;
  designSettings: T7DesignSettings;
}

export default function PreviewModalT7({ isOpen, onClose, data, designSettings }: Props) {
  const measureRef = useRef<HTMLDivElement>(null);
  const [pageCount, setPageCount] = useState(1);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) { setPageCount(1); return; }
    const el = measureRef.current;
    if (!el) return;
    const update = () => {
      const canvas = el.querySelector('.t7-canvas-container') as HTMLElement | null;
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
      className="fixed inset-0 z-[200] print:hidden"
      style={{ background: 'rgba(30,27,46,0.94)', overflowY: 'auto' }}
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="fixed right-6 top-6 z-[210] w-10 h-10 rounded-full flex items-center justify-center text-xl font-light shadow-lg hover:scale-105 transition-all"
        style={{ background: '#6B5EE1', color: '#fff' }}
      >✕</button>

      {pageCount > 1 && (
        <div
          className="fixed left-1/2 -translate-x-1/2 top-5 z-[210] text-xs font-medium px-4 py-1.5 rounded-full pointer-events-none"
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
        <ResumeCanvasT7 data={data} onChange={() => {}} designSettings={designSettings} isPreviewMode={true} />
      </div>

      {/* Pages */}
      <div
        className="flex flex-col items-center gap-6 py-16 px-4"
        style={{ minHeight: '100%' }}
        onClick={e => e.stopPropagation()}
      >
        {Array.from({ length: pageCount }, (_, pageIdx) => (
          <div
            key={pageIdx}
            className="w-full flex-shrink-0"
            style={{
              maxWidth: 794,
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
              <ResumeCanvasT7 data={data} onChange={() => {}} designSettings={designSettings} isPreviewMode={true} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
