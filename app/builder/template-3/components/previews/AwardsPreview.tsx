'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function AwardsPreview() {
  const items = [
    { title: 'Dean\'s List', org: 'Cornell School of Engineering' },
    { title: 'Valedictorian', org: 'South Boston High School' },
  ];
  return (
    <div>
      <PreviewHeading label="Awards" />
      <div className="grid grid-cols-2 gap-3">
        {items.map((a, i) => (
          <div key={i} className="flex items-start gap-[5px]">
            <div className="shrink-0 text-gray-600 mt-[1px]">
              <svg className="w-[11px] h-[11px]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M19 3v4M5 11h14M8 21h8M12 17v4M7 7h10V3H7v4zM5 11c0 3.866 3.134 7 7 7s7-3.134 7-7"/></svg>
            </div>
            <div>
              <div className="text-[10px] font-bold">{a.title}</div>
              <div className="text-[8px] text-[#6b7280] mt-[2px]">{a.org}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
