'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function InterestsPreview() {
  const items = [
    { label: 'TEDxBoston', desc: 'Recruited all speakers in the last 3 years, actually scaled the team from 5 to 12 people, attracted 7% of sponsors.' },
    { label: 'My espresso', desc: 'Got certified after Blue Bottle\'s barista 3-month training.' },
  ];
  return (
    <div>
      <PreviewHeading label="Interests" />
      <div className="grid grid-cols-2 gap-3">
        {items.map((it, i) => (
          <div key={i} className="flex gap-[5px]">
            <div className="text-[11px] text-[#E85C2C] leading-none">♥</div>
            <div>
              <div className="text-[10px] font-bold">{it.label}</div>
              <div className="text-[8px] text-[#6b7280] leading-[1.3] mt-[2px]">{it.desc}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
