'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function AdditionalSkillsPreview() {
  const skills = ['ReactJS', 'MongoDB', 'Redis', 'Angular 2', 'TypeScript', 'Gulp', 'Webpack', 'Node.js'];
  return (
    <div>
      <PreviewHeading label="Additional Skills" />
      <div className="text-[9px] font-bold mb-[6px]">Frontend</div>
      <div className="flex flex-wrap gap-1">
        {skills.map((s) => (
          <span key={s} className="text-[8px] px-[6px] py-[2px] border border-[#e5e7eb] rounded-[3px] text-[#374151] bg-white">
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}
