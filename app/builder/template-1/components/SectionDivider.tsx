'use client';
import React, { useState, useRef, useEffect } from 'react';

const DocIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14 2 14 8 20 8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <line x1="10" y1="9" x2="8" y2="9"/>
  </svg>
);

interface Props {
  nextSectionLabel: string;
  onAddSection: () => void;
  onAddNextSection: () => void;
  theme?: 'light' | 'dark';
}

export default function SectionDivider({ nextSectionLabel, onAddSection, onAddNextSection, theme = 'light' }: Props) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Close popup on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const isDark = theme === 'dark';

  return (
    <div
      ref={ref}
      className="relative flex items-center justify-center z-20 w-full group"
      style={{ height: 0 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { if (!open) setHovered(false); }}
    >
      {/* Invisible hit area for easier hovering without affecting layout height */}
      <div className="absolute inset-x-0 -top-3 h-6" />

      {/* Dashed separator line — always visible */}
      <div className={`absolute inset-x-0 border-t border-dashed ${isDark ? 'border-white/20' : 'border-gray-200'}`} />

      {/* + button — only visible on hover or when open */}
      <button
        onClick={() => setOpen(v => !v)}
        aria-label="Add section"
        className={`relative z-10 w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-bold
          transition-all duration-200 shadow-sm select-none
          ${open
            ? (isDark ? 'bg-white border-white text-gray-900 scale-110 shadow-md opacity-100' : 'bg-brand-green border-brand-green text-white scale-110 shadow-md opacity-100')
            : hovered
              ? (isDark 
                 ? 'bg-transparent border-white text-white opacity-100 scale-100'
                 : 'bg-white border-brand-green text-brand-green opacity-100 scale-100')
              : (isDark
                 ? 'opacity-0 scale-75 pointer-events-none bg-transparent border-white/30 text-white/50'
                 : 'opacity-0 scale-75 pointer-events-none bg-white border-gray-300 text-gray-400')
          }`}
      >
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>

      {/* Popup pill buttons */}
      {open && (
        <div
          className="absolute top-full mt-2.5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2"
          onClick={e => e.stopPropagation()}
        >
          <button
            onMouseDown={() => { onAddSection(); setOpen(false); setHovered(false); }}
            className="flex items-center gap-1.5 bg-brand-green hover:bg-brand-green-hover text-white
              px-4 py-1.5 rounded-full text-[12px] font-bold shadow-lg transition-colors whitespace-nowrap"
          >
            <DocIcon /> New Section
          </button>

          <button
            onMouseDown={() => { onAddNextSection(); setOpen(false); setHovered(false); }}
            className="flex items-center gap-1.5 bg-white hover:bg-gray-50 border border-gray-300
              text-gray-600 px-4 py-1.5 rounded-full text-[12px] font-semibold shadow-md
              transition-colors whitespace-nowrap"
          >
            <span className="font-bold">+</span> Add {nextSectionLabel}
          </button>
        </div>
      )}
    </div>
  );
}
