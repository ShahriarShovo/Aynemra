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
import { ResumeData, DesignSettings } from '../types';
import PagedEditorShell from './PagedView';

const A4_PX = Math.round(794 * (297 / 210)); // ≈ 1123 px

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ResumeData;
  sectionOrder: string[];
  designSettings?: DesignSettings;
}

export default function PreviewModal({ isOpen, onClose, data, sectionOrder, designSettings }: PreviewModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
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



      {/* Pages Container - Single Canvas with Visual Gaps */}
      <div
        className="flex flex-col items-center py-16 px-4"
        style={{ minHeight: '100%', transform: `scale(${scale})`, transformOrigin: 'top center' }}
        onClick={e => e.stopPropagation()}
      >
        <div style={{ width: 794, background: '#fff', boxShadow: '0 8px 40px rgba(0,0,0,0.5)', borderRadius: 3 }}>
          <PagedEditorShell canvasSelector=".canvas-container" showGaps={true} gapColor="rgba(30,27,46,0.94)">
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
          </PagedEditorShell>
        </div>
      </div>
    </div>
  );
}
