'use client';
import React, { useEffect, useState } from 'react';
import ResumeCanvasT1 from '../../1/components/ResumeCanvasT1';
import { T1ResumeData, T1DesignSettings } from '../../1/types';
import PagedEditorShell, { A4_PX } from '../../template-3/components/PagedView';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  data: T1ResumeData;
  designSettings: T1DesignSettings;
}

export default function PreviewModalT1({ isOpen, onClose, data, designSettings }: Props) {
  const [scale, setScale] = useState(1);

  // Compute a fit-to-viewport scale so the 794px canvas fits on smaller screens
  useEffect(() => {
    const compute = () => {
      // Subtract modal horizontal padding (32px each side = 64px total)
      const available = window.innerWidth - 64;
      setScale(Math.min(1, available / 794));
    };
    compute();
    window.addEventListener('resize', compute);
    return () => window.removeEventListener('resize', compute);
  }, []);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] print:hidden overflow-y-auto"
      style={{ background: 'rgba(30,27,46,0.94)' }}
      onClick={onClose}
    >
      {/* Close button */}
      <button
        onClick={onClose}
        className="fixed right-6 top-6 z-[110] w-10 h-10 rounded-full flex items-center justify-center text-xl font-light shadow-lg hover:scale-105 transition-all"
        style={{ background: '#6B5EE1', color: '#fff' }}
      >✕</button>

      {/* Centered canvas area */}
      <div
        className="flex justify-center py-16 px-8"
        onClick={e => e.stopPropagation()}
      >
        {/*
          Outer div: scaled down to fit viewport if needed.
          Width is always 794px (the canvas natural A4 width).
          transform-origin: top center so the scaling looks centred.
        */}
        <div
          style={{
            width: 794,
            transformOrigin: 'top center',
            transform: `scale(${scale})`,
            // When scaled down, the div no longer takes visual space equal to its
            // CSS width — correct the flow height so the modal scroll is accurate.
            marginBottom: scale < 1 ? `calc(${scale * 100}% - ${794}px)` : undefined,
          }}
        >
          {/*
            PagedEditorShell watches .t1-canvas-container (same selector as the editor).
            showGaps=true draws the dark gap strip between pages.
            gapColor matches the modal dark overlay background.
          */}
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
        </div>
      </div>
    </div>
  );
}
