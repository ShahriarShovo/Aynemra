'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function VolunteeringPreview() {
  return (
    <div>
      <PreviewHeading label="Volunteering" />
      <div className="flex justify-between items-baseline">
        <span className="text-[11px] font-bold">Executive Member</span>
        <span className="text-[9px] text-[#E85C2C]">2001 - 2004</span>
      </div>
      <div className="text-[10px] font-semibold text-[#E85C2C] mt-[2px]">AIESEC</div>
      <div className="text-[9px] text-[#6b7280] leading-[1.4] mt-1">
        • Organized local blood-donation camps<br />
        • Led a team of 10 volunteers for disaster relief
      </div>
    </div>
  );
}
