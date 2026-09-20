'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function StrengthsPreview() {
  const items = [
    { label: 'Go-getter', desc: '20+ recognitions have taught me that with persistence, one can achieve anything.' },
    { label: 'Team Player', desc: 'Collaborating across boundaries to achieve more than we could alone.' },
  ];
  return (
    <div>
      <PreviewHeading label="Strengths" />
      <div className="grid grid-cols-2 gap-2">
        {items.map((it, i) => (
          <div key={i} className="flex gap-[5px] px-2 py-[6px] border border-[#e5e7eb] rounded-[3px] bg-white">
            <div className="w-3 h-3 shrink-0 border-[1.2px] border-[#1f2937] rounded-sm flex items-center justify-center mt-[1px]">
              <span className="text-[8px] text-[#1f2937] font-bold">✓</span>
            </div>
            <div>
              <div className="text-[10px] font-bold">{it.label}</div>
              <div className="text-[8px] text-[#6b7280] leading-[1.3] mt-[2px]">
                {it.desc}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
