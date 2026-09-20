'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function LanguagesPreview() {
  const langs = [
    { name: 'English', level: 5, label: 'Proficient' },
    { name: 'Spanish', level: 4, label: 'Advanced' },
  ];
  return (
    <div>
      <PreviewHeading label="Languages" />
      <div className="grid grid-cols-2 gap-5">
        {langs.map((l) => (
          <div key={l.name}>
            <div className="flex items-baseline gap-[6px]">
              <span className="text-[11px] font-bold">{l.name}</span>
              <span className="text-[9px] text-[#6b7280]">{l.label}</span>
            </div>
            <div className="flex gap-[3px] mt-1">
              {[1,2,3,4,5].map((i) => (
                <span key={i} className={`w-[7px] h-[7px] rounded-full ${i <= l.level ? 'bg-[#E85C2C]' : 'bg-[#d1d5db]'}`} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
