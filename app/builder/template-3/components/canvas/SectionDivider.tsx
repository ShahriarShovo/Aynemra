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
  accentColor?: string;
  pageMarginLeft?: number;
}

export default function SectionDivider({
  nextSectionLabel,
  onAddSection,
  onAddNextSection,
  accentColor = '#2DC08D',
  pageMarginLeft = 40,
}: Props) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [btnHovered, setBtnHovered] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const isPopped = btnHovered;

  // Close popup on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div
      ref={ref}
      className="relative flex items-center justify-center z-20 w-full group/divider"
      style={{ height: 0 }}
    >
      {/* Center divider interactive hit area (strictly inside resume container) */}
      <div
        className="absolute inset-x-0 -top-3.5 h-7 flex items-center justify-center cursor-pointer z-10"
        onClick={() => setOpen(v => !v)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => { if (!open) setHovered(false); }}
      >
        {/* Dashed separator line — always visible */}
        <div
          className="absolute inset-x-0 border-t border-dashed transition-colors duration-150 pointer-events-none"
          style={{
            borderColor: (hovered || open) ? `${accentColor}80` : '#E5E7EB',
          }}
        />

        {/* + button in center — only visible on hover or when open */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(v => !v);
          }}
          aria-label="Add section"
          className={`relative z-10 w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-bold
            transition-all duration-200 shadow-sm select-none cursor-pointer
            ${open
              ? 'scale-110 shadow-md text-white'
              : hovered
                ? 'bg-white opacity-100 scale-100'
                : 'opacity-0 scale-75 pointer-events-none bg-white border-gray-300 text-gray-400'
            }`}
          style={{
            backgroundColor: open ? accentColor : '#ffffff',
            borderColor: open || hovered ? accentColor : '#D1D5DB',
            color: open ? '#ffffff' : hovered ? accentColor : '#6B7280',
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
        </button>
      </div>

      {/* ── Outside Left-end Quick Add Feature (OUTSIDE the resume container, inline with divider, pops on mouseover) ── */}
      <div
        className="absolute top-1/2 z-40 pointer-events-auto flex items-center"
        style={{
          left: `-${pageMarginLeft}px`,
          transform: 'translateX(-100%) translateY(-50%)',
        }}
        onMouseEnter={() => setBtnHovered(true)}
        onMouseLeave={() => setBtnHovered(false)}
      >
        {/* Quick Add Button — completely outside the resume container in the workspace */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onAddSection();
            setBtnHovered(false);
            setHovered(false);
            setOpen(false);
          }}
          onMouseEnter={() => setBtnHovered(true)}
          onMouseLeave={() => setBtnHovered(false)}
          className="flex items-center h-6 rounded-full bg-white border cursor-pointer select-none"
          style={{
            width: isPopped ? 'auto' : '24px',
            paddingLeft: isPopped ? '10px' : '0px',
            paddingRight: isPopped ? '10px' : '0px',
            justifyContent: isPopped ? 'flex-start' : 'center',
            borderColor: isPopped ? accentColor : '#CBD5E1',
            color: isPopped ? accentColor : '#64748B',
            boxShadow: isPopped ? '0 4px 12px rgba(0,0,0,0.1)' : '0 1px 2px rgba(0,0,0,0.05)',
            transform: isPopped ? 'scale(1.05)' : 'scale(1)',
            opacity: isPopped ? 1 : 0.35,
            transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
          title="Add section here"
          aria-label="Add section at this divider"
        >
          <svg
            width="11"
            height="11"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="shrink-0 transition-transform duration-200"
            style={{
              transform: isPopped ? 'rotate(90deg)' : 'rotate(0deg)',
            }}
          >
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>

          {/* Label text that POPS open on mouseover */}
          <span
            style={{
              maxWidth: isPopped ? '100px' : '0px',
              marginLeft: isPopped ? '6px' : '0px',
              opacity: isPopped ? 1 : 0,
              transition: 'all 0.2s ease',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
              fontWeight: 700,
              fontSize: '11px',
              color: accentColor,
              display: 'inline-block',
            }}
          >
            Add section
          </span>
        </button>

        {/* Subtle connector tick from button to the resume container's left edge */}
        <div
          className="h-px border-t border-dashed transition-all duration-200"
          style={{
            width: '10px',
            borderColor: isPopped ? accentColor : '#D1D5DB',
            opacity: isPopped ? 1 : 0.3,
          }}
        />
      </div>



      {/* Popup pill buttons in center */}
      {open && (
        <div
          className="absolute top-full mt-2.5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2"
          onClick={e => e.stopPropagation()}
        >
          <button
            onMouseDown={() => { onAddSection(); setOpen(false); setHovered(false); }}
            className="flex items-center gap-1.5 text-white
              px-4 py-1.5 rounded-full text-[12px] font-bold shadow-lg transition-opacity hover:opacity-95 whitespace-nowrap"
            style={{ backgroundColor: accentColor }}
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
