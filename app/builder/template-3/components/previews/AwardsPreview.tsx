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
          <div key={i} className="flex gap-[5px]">
            <span className="text-[11px]">🏆</span>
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
