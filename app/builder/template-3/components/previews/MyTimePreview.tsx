'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function MyTimePreview() {
  const items = ['Designing', 'Drawing', 'Establishing brand identities', 'Lunch + beer mode', 'Debugging ideas'];
  const segments = [
    { pct: 20, color: '#1f2937' },
    { pct: 15, color: '#4b5563' },
    { pct: 20, color: '#9ca3af' },
    { pct: 15, color: '#d1d5db' },
    { pct: 15, color: '#e5e7eb' },
    { pct: 15, color: '#f3f4f6' },
  ];
  let offset = 0;
  const R = 24, C = 2 * Math.PI * R;
  return (
    <div>
      <PreviewHeading label="My time" />
      <div className="flex gap-[14px] items-center">
        <svg width={64} height={64} viewBox="0 0 64 64">
          <circle cx={32} cy={32} r={R} fill="none" stroke="#f3f4f6" strokeWidth={10} />
          {segments.map((s, i) => {
            const len = (s.pct / 100) * C;
            const el = (
              <circle key={i} cx={32} cy={32} r={R} fill="none" stroke={s.color} strokeWidth={10}
                strokeDasharray={`${len} ${C - len}`} strokeDashoffset={-offset}
                transform="rotate(-90 32 32)" />
            );
            offset += len;
            return el;
          })}
          <circle cx={32} cy={32} r={13} fill="#fff" />
        </svg>
        <div>
          {items.map((label, i) => (
             <div key={i} className="flex items-center gap-1 text-[9px] text-[#374151] mb-[2px]">
               <span className="w-[7px] h-[7px] rounded-full bg-[#1f2937] shrink-0" />
               {label}
             </div>
          ))}
        </div>
      </div>
    </div>
  );
}
