'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function AdditionalExperiencePreview() {
  return (
    <div>
      <PreviewHeading label="Additional Experience" />
      {/* Job Title */}
      <div className="text-[10px] font-bold text-gray-900 leading-tight">Deputy Finance Director</div>
      {/* Company — italic */}
      <div className="text-[9px] italic text-gray-700 mt-[2px]">City of New York · Manhattan</div>
      {/* Metadata row: date + location */}
      <div className="flex items-center gap-2 mt-[3px]">
        <span className="text-[8px] text-gray-500 flex items-center gap-0.5">
          <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
          2013 – 2014
        </span>
        <span className="text-[8px] text-gray-400">|</span>
        <span className="text-[8px] text-gray-500 flex items-center gap-0.5">
          <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          New York, NY
        </span>
      </div>
      {/* Bullet list */}
      <ul className="list-disc pl-3 mt-[4px] space-y-[1px]">
        <li className="text-[8px] text-gray-600 leading-tight">Oversaw financial analysis of 70 buildings under the mayor&apos;s economic plan.</li>
        <li className="text-[8px] text-gray-600 leading-tight">Anchored 6-person team with origination of $3 billion in municipal bonds.</li>
      </ul>
    </div>
  );
}
