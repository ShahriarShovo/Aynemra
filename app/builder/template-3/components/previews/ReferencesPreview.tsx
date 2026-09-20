'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function ReferencesPreview() {
  const items = [
    { name: 'Thomas Brown', email: 'thomas.brown@gmail.com', phone: '1-505-254-1000' },
    { name: 'John Silver', email: 'j.silver@thorowitzandpartners.com' },
  ];
  return (
    <div>
      <PreviewHeading label="References" />
      {items.map((r, i) => (
        <div key={i} className="mb-2">
          <div className="text-[10px] font-bold">{r.name}</div>
          <div className="text-[8px] text-[#6b7280] mt-[2px]">{r.email}</div>
          {r.phone && <div className="text-[8px] text-[#6b7280]">{r.phone}</div>}
        </div>
      ))}
    </div>
  );
}
