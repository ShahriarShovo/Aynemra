'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function AdditionalPublicationsPreview() {
  return (
    <div>
      <PreviewHeading label="Additional Publications" />
      <div>
        <div className="text-[10px] font-bold">Dublin 101</div>
        <div className="text-[8px] text-[#6b7280] mt-[2px]">Dublin Globe</div>
        <div className="text-[7px] text-[#9ca3af] mt-[3px] flex gap-2">
          <span>📅 Data period</span>
          <span>🌐 www.dublinglobe.com/101</span>
        </div>
        <div className="text-[8px] text-[#374151] mt-[3px]">An intro to the startup ecosystem of Dublin.</div>
      </div>
    </div>
  );
}
