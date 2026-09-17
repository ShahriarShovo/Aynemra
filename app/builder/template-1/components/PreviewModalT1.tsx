'use client';
import React, { useEffect, useState } from 'react';
import ResumeCanvasT1 from './ResumeCanvasT1';
import { T1ResumeData, T1DesignSettings } from '../types';
import PagedEditorShell from '../../template-3/components/PagedView';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  data: T1ResumeData;
  designSettings: T1DesignSettings;
}

export default function PreviewModalT1({ isOpen, onClose, data, designSettings }: Props) {
  const [scale, setScale] = useState(1);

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
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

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

      <div className="flex justify-center py-16 px-8" onClick={e => e.stopPropagation()}>
        <div
          style={{
            width: 794,
            transformOrigin: 'top center',
            transform: `scale(${scale})`,
            marginBottom: scale < 1 ? `calc(${scale * 100}% - ${794}px)` : undefined,
          }}
        >
          {/* Same shell as builder — guarantees identical pagination */}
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
