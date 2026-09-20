'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function CustomPreview() {
  return (
    <div>
      <PreviewHeading label="Custom Title" />
      <div className="flex justify-between items-baseline">
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-[#E85C2C]">⚡</span>
          <span className="text-[10px] font-bold">Inspired &amp; Challenged</span>
        </div>
        <span className="text-[7px] text-[#6b7280]">10/2014 - 06/2015</span>
      </div>
      <div className="text-[8px] text-[#6b7280] leading-[1.35] mt-[3px]">
        more than 1 million children to love science, nature, and engineering through #ScienceForAll.
      </div>
    </div>
  );
}
