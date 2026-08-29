'use client';
import React, { useEffect } from 'react';
import ResumeCanvasT1 from '../../1/components/ResumeCanvasT1';
import { T1ResumeData, T1DesignSettings } from '../../1/types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  data: T1ResumeData;
  designSettings: T1DesignSettings;
}

export default function PreviewModalT1({ isOpen, onClose, data, designSettings }: Props) {
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-center bg-[#76738b]/95 overflow-y-auto py-12 print:hidden" onClick={onClose}>
      <button
        onClick={onClose}
        className="fixed right-8 top-8 bg-[#6B5EE1] text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#5a4ec4] transition-all text-xl font-light shadow-lg z-20 hover:scale-105"
      >✕</button>
      <div className="w-full max-w-[794px] flex flex-col relative pointer-events-none my-auto" onClick={e => e.stopPropagation()}>
        <div className="bg-white shadow-2xl rounded-sm overflow-hidden">
          <ResumeCanvasT1 data={data} onChange={() => {}} designSettings={designSettings} isPreviewMode />
        </div>
      </div>
    </div>
  );
}
