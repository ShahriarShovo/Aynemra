'use client';
import React from 'react';
import { PreviewHeading } from './SectionPreviewBase';

/* Custom section preview: gear icon + title + date, description, dotted divider, repeat */
export function CustomPreview() {
  const entries = [
    { title: 'Inspired & Challenged', date: '2020 – Present', desc: 'Volunteer mentor for junior engineers at local bootcamp.' },
    { title: 'Open Source Contributor', date: '2018 – 2020', desc: 'Contributed patches to widely-used UI component libraries.' },
  ];
  return (
    <div>
      <PreviewHeading label="SECTION TITLE" accent="#1f2937" />
      {entries.map((e, i) => (
        <div key={i}>
          {/* Header row: gear icon + title | calendar icon + date */}
          <div className="flex items-center justify-between gap-1 mb-[2px]">
            <div className="flex items-center gap-[4px] min-w-0">
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" className="shrink-0">
                <circle cx="12" cy="12" r="3"/>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
              </svg>
              <span className="text-[9px] font-bold text-gray-900 truncate">{e.title}</span>
            </div>
            <div className="flex items-center gap-[3px] shrink-0">
              <svg width="7" height="7" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              <span className="text-[8px] text-gray-500">{e.date}</span>
            </div>
          </div>
          {/* Description */}
          <div className="text-[8px] text-gray-500 leading-tight mb-[5px]">{e.desc}</div>
          {/* Dotted divider between entries */}
          {i < entries.length - 1 && (
            <div className="border-t border-dotted border-gray-300 mb-[5px]" />
          )}
        </div>
      ))}
    </div>
  );
}
