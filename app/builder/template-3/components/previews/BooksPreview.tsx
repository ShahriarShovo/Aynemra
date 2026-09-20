'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function BooksPreview() {
  return (
    <div>
      <PreviewHeading label="Books" />
      <div className="grid grid-cols-2 gap-[10px]">
        <div className="h-[80px] bg-gradient-to-br from-[#f87171] via-[#fbbf24] to-[#34d399] rounded-[3px] flex flex-col justify-end p-[6px] text-white">
          <div className="text-[6px] opacity-90">DANIEL H. PINK</div>
          <div className="text-[13px] font-[800] leading-none">FINDING</div>
          <div className="text-[13px] font-[800] leading-none">ELEMENT</div>
        </div>
        <div className="h-[80px] bg-gradient-to-br from-[#2563eb] to-[#06b6d4] rounded-[3px] flex items-center justify-center p-[6px] text-white text-[12px] font-[800] text-center">
          let my<br/>people go
        </div>
      </div>
    </div>
  );
}
