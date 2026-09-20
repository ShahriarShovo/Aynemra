'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function AdditionalExperiencePreview() {
  return (
    <div>
      <PreviewHeading label="Additional Experience" />
      <div className="text-[10px] font-bold">Deputy Finance Director</div>
      <div className="text-[8px] text-[#6b7280] mt-[2px]">City of New York</div>
      <div className="text-[7px] text-[#E85C2C] mt-[2px]">📅 2013 - 2014 · 📍 New York, NY</div>
      <div className="text-[8px] text-[#6b7280] leading-[1.35] mt-[3px]">
        • Oversaw financial analysis of 70 buildings under the mayor&apos;s economic plan.<br />
        • Anchored 6-person team with origination of $3 billion in municipal bonds.
      </div>
    </div>
  );
}
