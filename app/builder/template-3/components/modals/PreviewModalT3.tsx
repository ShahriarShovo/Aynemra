'use client';
import React, { useState, useEffect, useLayoutEffect } from 'react';
import { ResumeData, DesignSettings } from '../../types';
import { A4_W, A4_H, BRANDING_HEIGHT } from '../../a4';
import { setPaginationSource } from '../../paginateSource';
import { preparePagedResume } from '../../preparePagedResume';
import { waitForLayout } from '../../waitForLayout';

interface PreviewModalT3Props {
  isOpen: boolean;
  onClose: () => void;
  data: ResumeData;
  sectionOrder: string[];
  isAtsMode?: boolean;
  designSettings?: DesignSettings;
}

export default function PreviewModalT3({
  isOpen, onClose, data, sectionOrder, isAtsMode = true, designSettings,
}: PreviewModalT3Props) {
  const [pageCount, setPageCount] = useState(1);
  const [mutatedHtml, setMutatedHtml] = useState<string>('');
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
      setPageCount(1);
      setMutatedHtml('');
      setRendering(false);
      return;
    }
    let cancelled = false;

    (async () => {
      // The shared canvas is mounted at page level — query it instead of rendering our own.
      const shared = document.querySelector('#t3-shared-canvas .canvas-container') as HTMLElement | null;
      if (!shared) {
        console.error('[preview] Shared canvas not found');
        if (!cancelled) setRendering(false);
        return;
      }

      setRendering(true);
      await waitForLayout(shared);
      if (cancelled) return;

      try {
        setPaginationSource(shared);
        const { pageCount: pages, preparedHtml } = preparePagedResume(shared);

        if (!cancelled) {
          setPageCount(pages);
          setMutatedHtml(preparedHtml);
        }
      } catch (err) {
        console.error('[preview] Failed to paginate:', err);
        if (!cancelled) {
          setPageCount(1);
          setMutatedHtml('');
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    })();

    return () => { cancelled = true; };
  }, [isOpen, data, designSettings, sectionOrder]);

  if (!isOpen) return null;

  const isLoading = rendering || mutatedHtml === '';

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
              transform: `scale(${scale}) translateZ(0)`,
              transformOrigin: 'top left',
              textRendering: 'geometricPrecision',
              WebkitFontSmoothing: 'antialiased',
              backfaceVisibility: 'hidden',
            }}>
              {Array.from({ length: pageCount }).map((_, i) => (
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
                    <div
                      style={{
                        position: 'absolute',
                        top: -(i * A4_H),
                        left: 0,
                        width: '100%',
                      }}
                      dangerouslySetInnerHTML={{ __html: mutatedHtml }}
                    />
                    
                    {designSettings?.showBranding && (
                      <div
                        aria-hidden
                        className="absolute left-0 right-0 bottom-0 pointer-events-none"
                        style={{
                          height: BRANDING_HEIGHT,
                          background: '#FFFFFF',
                          borderTop: '1px solid #F3F4F6',
                        }}
                      >
                        <div className="h-full flex items-center justify-between px-10">
                          <span className="text-[9px] text-gray-400 font-medium">www.aynemra.site</span>
                          <span className="text-[9px] text-gray-400 font-medium tracking-wide">POWERED BY AYNEMRA</span>
                        </div>
                      </div>
                    )}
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
