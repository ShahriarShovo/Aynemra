'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function IndustryExpertisePreview() {
  const items = [
    { label: 'Leadership', level: 0.6 },
    { label: 'Management', level: 0.55 },
  ];
  return (
    <div>
      <PreviewHeading label="Industry Expertise" />
      <div className="grid grid-cols-2 gap-4">
        {items.map((it) => (
          <div key={it.label}>
            <div className="text-[10px] font-bold mb-1">{it.label}</div>
            <div className="relative h-[2px] bg-[#e5e7eb] rounded-sm">
              <div className="h-[2px] bg-[#1f2937] rounded-sm" style={{ width: `${it.level * 100}%` }} />
              <div className="absolute top-[-3px] w-2 h-2 bg-[#1f2937] rounded-full" style={{ left: `calc(${it.level * 100}% - 4px)` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
