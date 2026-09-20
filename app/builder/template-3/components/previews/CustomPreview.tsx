'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function CustomPreview() {
  return (
    <div>
      <PreviewHeading label="SECTION TITLE" accent="#1f2937" />
      <div className="flex justify-between items-baseline mt-2">
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] text-[#E85C2C]">◈</span>
          <span className="text-[11px] font-bold text-[#1f2937]">Title</span>
        </div>
        <span className="text-[9px] text-[#6b7280]">Date</span>
      </div>
      <div className="text-[9px] text-[#6b7280] leading-[1.35] mt-[2px] ml-[14px]">
        Description
      </div>
    </div>
  );
}
