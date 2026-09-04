'use client';
import React, { useState } from 'react';
import ResumeCanvasT7 from './ResumeCanvasT7';
import { T7ResumeData } from '../types';
import { T7DesignSettings } from '../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  data: T7ResumeData;
  designSettings: T7DesignSettings;
}

export default function PreviewModalT7({ isOpen, onClose, data, designSettings }: Props) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[200] bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-2xl overflow-auto max-h-[90vh] max-w-[794px] w-full" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between z-10">
          <span className="text-[14px] font-bold text-gray-700">Preview</span>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700 text-2xl leading-none">✕</button>
        </div>
        <div className="p-4">
          <ResumeCanvasT7 data={data} onChange={() => {}} designSettings={designSettings} isPreviewMode={true} />
        </div>
      </div>
    </div>
  );
}
