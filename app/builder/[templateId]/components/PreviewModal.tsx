'use client';
import React, { useEffect } from 'react';
import ResumeCanvas from './ResumeCanvas';
import { ResumeData } from '../types';

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ResumeData;
  sectionOrder: string[];
}

export default function PreviewModal({ isOpen, onClose, data, sectionOrder }: PreviewModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-center bg-[#76738b]/95 overflow-y-auto py-12 print:hidden" onClick={onClose}>
      <button 
        onClick={onClose} 
        className="fixed right-8 top-8 bg-[#6B5EE1] text-white w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#5a4ec4] transition-all text-xl font-light shadow-lg z-20 hover:scale-105"
      >
        ✕
      </button>
      
      <div 
        className="w-full max-w-[794px] flex flex-col relative pointer-events-none my-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Render a scaled down or actual size read-only view of the resume */}
        <div className="bg-white shadow-2xl rounded-sm overflow-hidden">
          <ResumeCanvas
            data={data}
            sectionOrder={sectionOrder}
            activeSection={null}
            onSectionClick={() => {}}
            onChange={() => {}}
            onSectionsChange={() => {}}
            isAtsMode={true}
            isPreviewMode={true}
          />
        </div>
      </div>
    </div>
  );
}
