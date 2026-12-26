'use client';

import React, { useEffect, useRef, useState } from 'react';

import ResumeCanvasT2 from './ResumeCanvasT2';
import { T2ResumeData, T2DesignSettings } from '../types';
import { A4_W, A4_H } from '../a4';
import { paginateT2, T2_BRANDING } from '../paginate';
import { waitForAssets } from '../../shared/paging';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  data: T2ResumeData;
  designSettings: T2DesignSettings;
}

interface Pages {
  html: string;
  count: number;
  showBranding: boolean;
}

export default function PreviewModalT2({ isOpen, onClose, data, designSettings }: Props) {
  const measureRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<Pages | null>(null);
  const [scale, setScale] = useState(1);

  // Fit-to-viewport
  useEffect(() => {
    const compute = () => setScale(Math.min(1, (window.innerWidth - 64) / A4_W));
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  // Lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    let cancelled = false;

    const timer = setTimeout(async () => {
      const canvas = measureRef.current?.querySelector<HTMLElement>('.t2-canvas-container');
      if (!canvas) return;
      await waitForAssets(canvas);
      if (cancelled) return;

      const { pageCount } = paginateT2(canvas);
      setPages({
        html: canvas.outerHTML.replace(/contenteditable="true"/g, 'contenteditable="false"'),
        count: pageCount,
        showBranding: canvas.dataset.branding === '1',
      });
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isOpen, data, designSettings]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[200] print:hidden overflow-y-auto"
      style={{ background: 'rgba(30,27,46,0.94)' }}
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="fixed right-6 top-6 z-[210] w-10 h-10 rounded-full flex items-center justify-center text-xl font-light shadow-lg hover:scale-105 transition-all"
        style={{ background: '#0E47CB', color: '#fff' }}
      >
        ✕
      </button>

      {/* ── Hidden measurement pass ─────────────────── */}
      <div
        ref={measureRef}
        aria-hidden
        style={{ position: 'absolute', left: -99999, top: 0, width: A4_W, visibility: 'hidden', pointerEvents: 'none' }}
      >
        <ResumeCanvasT2 data={data} onChange={() => {}} designSettings={designSettings} isPreviewMode={true} />
      </div>

      {!pages && (
        <div className="fixed inset-0 flex flex-col items-center justify-center pointer-events-none z-50">
          <span className="loader scale-150"></span>
          <p className="mt-8 text-sm font-medium text-[#93B4FA] tracking-widest uppercase animate-pulse">
            Rendering preview...
          </p>
        </div>
      )}

      {/* ── Visible pages ───────────────────────────────────────────── */}
      {pages && (
        <div className="flex justify-center py-16 px-8" onClick={(e) => e.stopPropagation()}>
          <div style={{ width: A4_W * scale }}>
            <div
              style={{
                width: A4_W,
                transform: `scale(${scale}) translateZ(0)`,
                transformOrigin: 'top left',
                textRendering: 'geometricPrecision',
                WebkitFontSmoothing: 'antialiased',
                backfaceVisibility: 'hidden',
              }}
            >
              {Array.from({ length: pages.count }).map((_, i) => (
                <div key={i} style={{ marginBottom: 28 }}>
                  <div
                    style={{
                      width: A4_W,
                      height: A4_H,
                      overflow: 'hidden',
                      background: '#fff',
                      boxShadow: '0 8px 28px rgba(0,0,0,0.35)',
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{ position: 'absolute', top: -(i * A4_H), left: 0, width: A4_W }}
                      dangerouslySetInnerHTML={{ __html: pages.html }}
                    />
                    {pages.showBranding && <div dangerouslySetInnerHTML={{ __html: T2_BRANDING }} />}
                  </div>

                  <div
                    style={{
                      textAlign: 'center',
                      color: '#93B4FA',
                      fontSize: 11,
                      letterSpacing: 2,
                      marginTop: 10,
                      textTransform: 'uppercase',
                    }}
                  >
                    Page {i + 1} / {pages.count}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
