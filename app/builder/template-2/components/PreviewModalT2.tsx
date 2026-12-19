
'use client';

import React, {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import ResumeCanvasT2 from './ResumeCanvasT2';
import { T2ResumeData, T2DesignSettings } from '../types';
import { A4_W, A4_H, PAGE_CUT_MARGIN } from '../a4';
import { computePageBreaks } from '../paginate';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  data: T2ResumeData;
  designSettings: T2DesignSettings;
}

export default function PreviewModalT2({
  isOpen,
  onClose,
  data,
  designSettings,
}: Props) {
  const measureRef = useRef<HTMLDivElement>(null);

  const [pageStarts, setPageStarts] = useState<number[]>([0]);
  const [scale, setScale] = useState(1);
  const [isReady, setIsReady] = useState(false);

  // Fit-to-viewport
  useEffect(() => {
    const compute = () => {
      const available = window.innerWidth - 64;
      setScale(Math.min(1, available / A4_W));
    };

    compute();

    window.addEventListener('resize', compute);

    return () => {
      window.removeEventListener('resize', compute);
    };
  }, []);

  // Lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  // Measure once per open, then compute page breaks
  useLayoutEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    // Wait one frame for fonts/images to settle
    const t = setTimeout(() => {
      if (cancelled || !measureRef.current) return;

      const calculatedPageStarts = computePageBreaks(
        measureRef.current
      );

      if (cancelled) return;

      setPageStarts(calculatedPageStarts);
      setIsReady(true);
    }, 150);

    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [isOpen, data, designSettings]);

  if (!isOpen) return null;

  const pageCount = pageStarts.length;

  return (
    <div
      className="fixed inset-0 z-[200] print:hidden overflow-y-auto"
      style={{ background: 'rgba(30,27,46,0.94)' }}
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="fixed right-6 top-6 z-[210] w-10 h-10 rounded-full flex items-center justify-center text-xl font-light shadow-lg hover:scale-105 transition-all"
        style={{ background: '#6B5EE1', color: '#fff' }}
      >
        ✕
      </button>

      {/* ── Hidden measurement pass (rendered ONCE) ─────────────────── */}
      <div
        ref={measureRef}
        aria-hidden
        style={{
          position: 'absolute',
          left: -99999,
          top: 0,
          width: A4_W,
          visibility: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <ResumeCanvasT2
          data={data}
          onChange={() => {}}
          designSettings={designSettings}
          isPreviewMode={true}
        />
      </div>

      {!isReady && (
        <div className="fixed inset-0 flex flex-col items-center justify-center pointer-events-none z-50">
          <span className="loader scale-150"></span>

          <p className="mt-8 text-sm font-medium text-[#9B92C9] tracking-widest uppercase animate-pulse">
            Rendering preview...
          </p>
        </div>
      )}

      {/* ── Visible pages ───────────────────────────────────────────── */}
      {isReady && (
        <div
          className="flex justify-center py-16 px-8"
          onClick={(e) => e.stopPropagation()}
        >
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
              {pageStarts.map((startY, i) => {
                const endY = pageStarts[i + 1] ?? startY + A4_H;
                const pageH = Math.min(A4_H, endY - startY);

                return (
                  <div key={i} style={{ marginBottom: 28 }}>
                    {/* Page frame */}
                    <div
                      style={{
                        width: A4_W,
                        height: A4_H, // always a true A4 page
                        overflow: 'hidden',
                        background: '#fff',
                        boxShadow: '0 8px 28px rgba(0,0,0,0.35)',
                        position: 'relative',
                      }}
                    >
                      {/* The slice container (clips the exact content for this page) */}
                      <div
                        style={{
                          width: A4_W,
                          height: pageH, // Use precise slice height
                          overflow: 'hidden',
                          marginTop: i === 0 ? 0 : PAGE_CUT_MARGIN,
                        }}
                      >
                        {/* The canvas, shifted up to reveal the slice */}
                        <div style={{ marginTop: -startY }}>
                          <ResumeCanvasT2
                            data={data}
                            onChange={() => {}}
                            designSettings={designSettings}
                            isPreviewMode={true}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Page number */}
                    <div
                      style={{
                        textAlign: 'center',
                        color: '#9B92C9',
                        fontSize: 11,
                        letterSpacing: 2,
                        marginTop: 10,
                        textTransform: 'uppercase',
                      }}
                    >
                      Page {i + 1} / {pageCount}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
