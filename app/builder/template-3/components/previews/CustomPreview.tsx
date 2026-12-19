'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

// Declare GearIcon outside CustomPreview
const GearIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#E85C2C"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="shrink-0"
  >
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);

/* Custom section preview — shows ONE entry, large, filling the card,
 * mirroring the live CustomSectionRenderer's per-entry layout:
 *   row 1: ◈ icon + title  |  date
 *   row 2: description
 * Represents the "everything enabled" configuration. */
export function CustomPreview() {
  const entry = {
    title: 'Inspired & Challenged',
    date: '2020 – Present',
    desc: 'Volunteer mentor for junior engineers at a local bootcamp, helping them build real-world projects.',
  };

  return (
    <div>
      <PreviewHeading label="Custom Title" accent="#1f2937" />

      {/* Single entry, big */}
      <div className="mt-[10px] p-[10px] rounded-[5px] border border-gray-200 bg-white">
        {/* Row 1: icon + title | date */}
        <div className="flex items-baseline justify-between gap-[8px] mb-[6px]">
          <div className="flex items-center gap-[6px] min-w-0 flex-1">
            <GearIcon />
            <span className="text-[13px] font-bold text-gray-900 truncate leading-tight">
              {entry.title}
            </span>
          </div>
          <span className="text-[10px] text-gray-500 shrink-0 leading-tight">
            {entry.date}
          </span>
        </div>

        {/* Row 2: description */}
        <div className="text-[10px] text-gray-600 leading-relaxed [overflow-wrap:anywhere]">
          {entry.desc}
        </div>
      </div>
    </div>
  );
}