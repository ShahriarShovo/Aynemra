
'use client';
import React, { useEffect, useState, useRef } from 'react';
import ResumeCanvasT1 from './ResumeCanvasT1';
import { T1ResumeData, T1DesignSettings } from '../types';
import PagedEditorShell, { A4_PX } from './PagedView';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  data: T1ResumeData;
  designSettings: T1DesignSettings;
}

export default function PreviewModalT1({ isOpen, onClose, data, designSettings }: Props) {
  const [scale, setScale] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [isReady, setIsReady] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const compute = () => {
      // Fit a 794px-wide page inside the modal with 64px horizontal padding
      const available = window.innerWidth - 64;
      setScale(Math.min(1, available / 794));
    };
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Detect page count after render by reading the canvas height
  useEffect(() => {
    if (!isOpen) return;

    let measurementTimer: ReturnType<typeof setTimeout> | undefined;

    const initialTimer = setTimeout(() => {
      setIsReady(false);

      measurementTimer = setTimeout(() => {
        if (!modalRef.current) return;

        const canvas = modalRef.current.querySelector('.t1-canvas-container') as HTMLElement | null;
        if (!canvas) return;

        const h = canvas.scrollHeight || canvas.offsetHeight;

        setPageCount(Math.max(1, Math.ceil((h - 40) / A4_PX)));
        setIsReady(true);
      }, 350);
    }, 0);

    return () => {
      clearTimeout(initialTimer);

      if (measurementTimer) {
        clearTimeout(measurementTimer);
      }
    };
  }, [isOpen, data, designSettings]);

  if (!isOpen) return null;

  return (
    <div
      ref={modalRef}
      className="fixed inset-0 z-[100] print:hidden overflow-y-auto"
      style={{ background: 'rgba(30,27,46,0.94)' }}
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="fixed right-6 top-6 z-[110] w-10 h-10 rounded-full flex items-center justify-center text-xl font-light shadow-lg hover:scale-105 transition-all"
        style={{ background: '#6B5EE1', color: '#fff' }}
      >✕</button>

      {!isReady && (
        <div className="fixed inset-0 flex flex-col items-center justify-center pointer-events-none z-50">
          <span className="loader scale-150"></span>
          <p className="mt-8 text-sm font-medium text-[#9B92C9] tracking-widest uppercase animate-pulse">
            Rendering preview...
          </p>
        </div>
      )}

      <div className="flex justify-center py-16 px-8" onClick={e => e.stopPropagation()}>
        <div
          style={{
            width: 794,
            transformOrigin: 'top center',
            transform: `scale(${scale}) translateZ(0)`,
            marginBottom: scale < 1 ? `calc(${scale * 100}% - ${794}px)` : undefined,
            position: 'relative',
            textRendering: 'geometricPrecision',
            WebkitFontSmoothing: 'antialiased',
            backfaceVisibility: 'hidden',
          }}
        >
          {/* Same shell as builder — guarantees identical pagination */}
          <div style={{ opacity: isReady ? 1 : 0, transition: 'opacity 0.2s ease-in-out' }}>
            <PagedEditorShell
              canvasSelector=".t1-canvas-container"
              showGaps={true}
              gapColor="rgba(30,27,46,0.94)"
            >
              <ResumeCanvasT1
                data={data}
                onChange={() => {}}
                designSettings={designSettings}
                isPreviewMode={true}
              />
            </PagedEditorShell>

            {/* Per-page branding overlays — one at the bottom of each page EXCEPT the last */}
            {/* (The last page already has the inline branding from ResumeCanvasT1) */}
            {designSettings.showBranding && Array.from({ length: pageCount }).map((_, i) => {
              if (i === pageCount - 1) return null;
              return (
                <div
                  key={i}
                  aria-hidden
                  style={{
                    position: 'absolute',
                    top: (i + 1) * A4_PX - 44,
                    left: 0,
                    right: 0,
                    height: 32,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingLeft: 16,    // inside the dark sidebar
                    paddingRight: 24,
                    pointerEvents: 'none',
                    zIndex: 200,
                  }}
                >
                  <span style={{ fontSize: 8.5, color: 'rgba(255,255,255,0.55)', fontFamily: 'system-ui, sans-serif' }}>
                    www.aynemra.site
                  </span>
                  <span style={{ fontSize: 8.5, color: '#a0a0a0', fontFamily: 'system-ui, sans-serif' }}>
                    POWERED BY AYNEMRA
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
