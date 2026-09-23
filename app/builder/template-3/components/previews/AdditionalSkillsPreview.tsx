'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function AdditionalSkillsPreview() {
  const skills = ['ReactJS', 'MongoDB', 'Redis', 'Angular 2', 'TypeScript', 'Gulp', 'Webpack', 'Node.js'];
  return (
    <div>
      <PreviewHeading label="Additional Skills" />
      {/* Sub-header */}
      <div className="text-[9px] font-bold text-gray-900 mb-[6px]">Frontend</div>
      {/* Tag cloud */}
      <div className="flex flex-wrap gap-1">
        {skills.map((s) => (
          <span
            key={s}
            className="text-[8px] px-[5px] py-[2px] bg-gray-100 rounded-[3px] text-gray-700"
          >
            {s}
          </span>
        ))}
      </div>
    </div>
  );
}
