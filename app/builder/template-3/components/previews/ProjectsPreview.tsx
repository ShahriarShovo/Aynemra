'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

export function ProjectsPreview() {
  return (
    <div>
      <PreviewHeading label="Projects" />
      <div>
        <div className="flex justify-between items-baseline">
          <div className="text-[10px] font-bold text-gray-900">Tesla Model S for Kids</div>
          <div className="text-[8px] text-gray-400 font-medium">2021 - 2022</div>
        </div>
        <div className="text-[8px] text-gray-500 font-medium mb-1">Lead Developer • Remote</div>
        <div className="text-[8px] text-gray-600 leading-[1.3] line-clamp-2">
          Designed battery management system and improved efficiency by 20%.
        </div>
      </div>
    </div>
  );
}
