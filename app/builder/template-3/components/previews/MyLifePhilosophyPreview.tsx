'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function MyLifePhilosophyPreview() {
  return (
    <div>
      <PreviewHeading label="My Life Philosophy" />
      <div className="flex justify-between items-start gap-4">
        <div className="text-[9px] text-[#374151] italic leading-[1.4] flex-1">
          First they ignore you, then they laugh at you, then they fight you, then you win.
        </div>
        <div className="text-[8px] text-[#6b7280] whitespace-nowrap">Mahatma Gandhi</div>
      </div>
    </div>
  );
}
