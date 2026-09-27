'use client';
import React, { useState, useRef, useEffect } from 'react';
import { T2ResumeData } from '../types';

const DocIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <line x1="10" y1="9" x2="8" y2="9"/>
  </svg>
);

// Ordered list of built-in sections — "next available" is always the first one not yet in sectionOrder
const T2_BUILTIN_SECTIONS = [
  { id: 'experience',      label: 'Work Experience' },
  { id: 'education',       label: 'Education' },
  { id: 'coreSkills',      label: 'Core Skills' },
  { id: 'technicalSkills', label: 'Technical Skills' },
  { id: 'leadership',      label: 'Leadership & Extracurricular' },
];

interface Props {
  afterIndex: number;    // Insert after this position (-1 = before all sections)
  data: T2ResumeData;
  onChange: (d: T2ResumeData) => void;
  isPreview: boolean;
  onAddSection: (idx: number) => void;
  accentColor?: string;
}

export default function T2SectionDivider({ afterIndex, data, onChange, isPreview, onAddSection, accentColor = '#32B383' }: Props) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  if (isPreview) return null;

  const insertAt = afterIndex < 0 ? 0 : afterIndex + 1;

  const addBuiltinSection = (id: string) => {
    if (data.sectionOrder.includes(id)) return;
    const newOrder = [...data.sectionOrder];
    newOrder.splice(insertAt, 0, id);
    onChange({ ...data, sectionOrder: newOrder });
    setOpen(false);
    setHovered(false);
  };

  const handleAddCustomSection = () => {
    onAddSection(afterIndex);
    setOpen(false);
    setHovered(false);
  };

  // The "next" section is simply the first built-in not yet added
  const nextSection = T2_BUILTIN_SECTIONS.find(s => !data.sectionOrder.includes(s.id)) ?? null;

  return (
    <div
      ref={ref}
      className={`relative flex items-center justify-center w-full ${open ? 'z-[99]' : 'z-20'}`}
      style={{ height: 0 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { if (!open) setHovered(false); }}
    >
      {/* Invisible hit area for easier hovering without affecting layout height */}
      <div className="absolute inset-x-0 -top-3 h-6 cursor-pointer z-10" onClick={() => setOpen(v => !v)} />

      {/* Dashed separator line — always visible */}
      <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-dashed border-gray-200" />

      {/* + trigger button */}
      <button
        onClick={() => setOpen(v => !v)}
        aria-label="Add section"
        className={`relative z-10 w-6 h-6 rounded-full border-2 flex items-center justify-center font-bold
          transition-all duration-200 shadow-sm select-none
          ${open
            ? 'text-white scale-110 shadow-md'
            : hovered
              ? 'bg-white opacity-100 scale-100'
              : 'opacity-0 scale-75 pointer-events-none bg-white border-gray-300 text-gray-400'
          }`}
        style={{
          ...(open ? { backgroundColor: accentColor, borderColor: accentColor } : {}),
          ...(hovered && !open ? { borderColor: accentColor, color: accentColor } : {})
        }}
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>

      {/* Popup — two pill buttons in one row, matching Template-1 style */}
      {open && (
        <div
          className="absolute top-full mt-2.5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2"
          onClick={e => e.stopPropagation()}
        >
          {/* Green pill — "New Section" */}
          <button
            onMouseDown={() => { handleAddCustomSection(); }}
            className="flex items-center gap-1.5 text-white
              px-4 py-1.5 rounded-full text-[12px] font-bold shadow-lg transition-opacity hover:opacity-90 whitespace-nowrap"
            style={{ backgroundColor: accentColor }}
          >
            <DocIcon /> New Section
          </button>

          {/* White/outlined pill — "Add [next section]" — only when there is one */}
          {nextSection && (
            <button
              onMouseDown={() => { addBuiltinSection(nextSection.id); }}
              className="flex items-center gap-1.5 bg-white hover:bg-gray-50 border border-gray-300
                text-gray-600 px-4 py-1.5 rounded-full text-[12px] font-semibold shadow-md
                transition-colors whitespace-nowrap"
            >
              <span className="font-bold">+</span> Add {nextSection.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
