'use client';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ResumeCanvas from './ResumeCanvas';
import { ResumeData, DesignSettings } from '../types';
import { A4_W, A4_H, PAGE_TOP_PAD } from '../a4';
import { rasterizePages, RasterPage } from '../paginateRender';
import { setPaginationSource } from '../paginateSource';

interface PreviewModalT3Props {
  isOpen: boolean;
  onClose: () => void;
  data: ResumeData;
  sectionOrder: string[];
  designSettings?: DesignSettings;
}

export default function PreviewModalT3({
  isOpen, onClose, data, sectionOrder, designSettings,
}: PreviewModalT3Props) {
  const measureRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<RasterPage[]>([]);
  const [rendering, setRendering] = useState(false);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const onResize = () => {
      const available = window.innerWidth - 64;
      setScale(Math.min(1, available / A4_W));
    };
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useLayoutEffect(() => {
    if (!isOpen) {
      setPages([]);
      setRendering(false);
      return;
    }
    let cancelled = false;

    (async () => {
      if (!measureRef.current) return;

      setRendering(true);
      // Let fonts and images settle before measuring.
      await document.fonts.ready;
      const imgs = Array.from(measureRef.current.querySelectorAll('img'));
      await Promise.all(
        imgs.map(img =>
          img.complete
            ? Promise.resolve()
            : new Promise<void>(r => {
                img.addEventListener('load', () => r(), { once: true });
                img.addEventListener('error', () => r(), { once: true });
              })
        )
      );

      try {
        setPaginationSource(measureRef.current);
        const result = await rasterizePages(measureRef.current);
        if (!cancelled) setPages(result);
      } catch (err) {
        console.error('Failed to rasterize pages:', err);
        if (!cancelled) setPages([]);
      } finally {
        if (!cancelled) setRendering(false);
      }
    })();

    return () => { cancelled = true; };
  }, [isOpen, data, designSettings, sectionOrder]);

  if (!isOpen) return null;

  const pageCount = pages.length;
  const isLoading = rendering || pageCount === 0;

  return (
    <div
      className="fixed inset-0 z-[100] print:hidden overflow-y-auto"
      style={{ background: 'rgba(30,27,46,0.94)' }}
      onClick={onClose}
    >
      <button
        onClick={onClose}
        className="fixed right-6 top-6 z-[110] w-10 h-10 rounded-full flex items-center justify-center text-xl font-light shadow-lg hover:scale-105 transition-all"
        style={{ background: '#6B5EE1', color: '#fff' }}
      >✕</button>

      {/*
        Single off-screen render. visibility MUST be 'visible'
        (not hidden) so html-to-image can capture it. We move it
        off-screen with left: 0 and opacity: 0 instead.
      */}
      <div
        ref={measureRef}
        aria-hidden
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: A4_W,
          opacity: 0,
          pointerEvents: 'none',
          zIndex: -1,
        }}
      >
        <ResumeCanvas
          data={data}
          sectionOrder={sectionOrder}
          activeSection={null}
          onSectionClick={() => {}}
          onChange={() => {}}
          onSectionsChange={() => {}}
          isAtsMode={true}
          isPreviewMode={true}
          designSettings={designSettings}
        />
      </div>

      {isLoading && (
        <div className="fixed inset-0 flex flex-col items-center justify-center pointer-events-none z-50">
          <span className="loader scale-150"></span>
          <p className="mt-8 text-sm font-medium text-[#9B92C9] tracking-widest uppercase animate-pulse">
            Rendering preview...
          </p>
        </div>
      )}

      {!isLoading && (
        <div className="flex justify-center py-16 px-8" onClick={e => e.stopPropagation()}>
          <div style={{ width: A4_W * scale }}>
            <div style={{
              width: A4_W,
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
            }}>
              {pages.map((p, i) => (
                <div key={i} style={{ marginBottom: 28 }}>
                  <div style={{
                    width: A4_W,
                    height: A4_H,
                    overflow: 'hidden',
                    background: '#fff',
                    boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
                    borderRadius: 3,
                    position: 'relative',
                  }}>
                    <img
                      src={p.dataUrl}
                      alt={`Page ${i + 1}`}
                      style={{
                        display: 'block',
                        width: A4_W,
                        marginTop: i === 0 ? 0 : PAGE_TOP_PAD,
                      }}
                    />
                  </div>
                  <div style={{
                    textAlign: 'center', color: '#9B92C9',
                    fontSize: 11, letterSpacing: 2,
                    marginTop: 10, textTransform: 'uppercase',
                  }}>
                    Page {i + 1} / {pageCount}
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
