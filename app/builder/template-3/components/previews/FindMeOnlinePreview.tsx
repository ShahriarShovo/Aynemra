'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function FindMeOnlinePreview() {
  return (
    <div>
      <PreviewHeading label="Find me online" />
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-[5px]">
          <div className="w-[13px] h-[13px] bg-[#1877f2] rounded-sm text-white text-[9px] font-[800] flex items-center justify-center">f</div>
          <div>
            <div className="text-[10px] font-bold">Facebook</div>
            <div className="text-[8px] text-[#6b7280]">username</div>
          </div>
        </div>
        <div className="flex items-center gap-[5px]">
          <div className="w-[13px] h-[13px] bg-[#0a66c2] rounded-sm text-white text-[8px] font-[800] flex items-center justify-center">in</div>
          <div>
            <div className="text-[10px] font-bold">LinkedIn</div>
            <div className="text-[8px] text-[#6b7280]">username</div>
          </div>
        </div>
      </div>
    </div>
  );
}
