'use client';
import React, { useState, useRef } from 'react';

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
  nextSectionLabel?: string;
  onAddSection: () => void;
  onAddNextSection?: () => void;
  theme?: 'light' | 'dark';
  accentColor?: string;
  sidebarColor?: string;
  align?: 'left' | 'right';
  pageMarginLeft?: number;
  pageMarginRight?: number;
  buttonLabel?: string;
  isDragActive?: boolean;
  onDropHere?: (payload: { type: string; label: string }) => void;
}

export default function SectionDivider({
  nextSectionLabel,
  onAddSection,
  onAddNextSection,
  theme = 'light',
  accentColor = '#2DC08D',
  sidebarColor = '#1E2A3A',
  align,
  pageMarginLeft = 20,
  pageMarginRight = 28,
  buttonLabel,
  isDragActive = false,
  onDropHere,
}: Props) {
  const [hovered, setHovered] = useState(false);
  const [btnHovered, setBtnHovered] = useState(false);
  const [isDropOver, setIsDropOver] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const isDark = theme === 'dark';
  const isPopped = btnHovered;

  // Align right for main content column, left for dark sidebar
  const isRightAlign = align === 'right' || (!align && !isDark);
  const defaultLabel = isRightAlign ? 'Add Main Section' : 'Add Left Section';
  const displayLabel = buttonLabel || defaultLabel;

  return (
    <div
      ref={ref}
      className="relative flex items-center justify-center z-20 w-full group/divider"
      style={{ height: 0 }}
    >
      {/* Center divider interactive hit area (strictly inside resume container) */}
      <div
        className={`absolute inset-x-0 ${isDropOver ? '-top-4 h-8' : '-top-3.5 h-7'} flex items-center justify-center cursor-pointer z-10 transition-all`}
        onClick={onAddSection}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onDragOver={(e) => {
          if (!e.dataTransfer.types.includes('application/x-t1-section')) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
          if (!isDropOver) setIsDropOver(true);
        }}
        onDragLeave={(e) => {
          if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) {
            setIsDropOver(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setIsDropOver(false);
          const raw = e.dataTransfer.getData('application/x-t1-section');
          if (!raw) return;
          try {
            const payload = JSON.parse(raw);
            onDropHere?.(payload);
          } catch {}
        }}
      >
        {isDropOver ? (
          <div
            className="w-full h-full rounded-md border-2 border-dashed flex items-center justify-center shadow-xs"
            style={{
              borderColor: accentColor,
              backgroundColor: `${accentColor}18`,
            }}
          >
            <span
              className="text-[10px] font-bold px-2.5 py-0.5 rounded-full text-white shadow-sm flex items-center gap-1"
              style={{ backgroundColor: accentColor }}
            >
              + Drop to insert here
            </span>
          </div>
        ) : (
          <>
            {/* Dashed separator line — always visible */}
            <div
              className={`absolute inset-x-0 border-t border-dashed transition-colors duration-150 pointer-events-none ${
                isDark
                  ? (hovered || isDragActive ? 'border-white/50' : 'border-white/20')
                  : (hovered || isDragActive ? 'border-brand-green/50' : 'border-gray-200')
              }`}
              style={{
                ...(!isDark && (hovered || isDragActive) ? { borderColor: `${accentColor}80` } : {}),
              }}
            />

            {/* + button in center — only visible on hover */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAddSection();
              }}
              aria-label="Add section"
              className={`relative z-10 w-6 h-6 rounded-full border-2 flex items-center justify-center text-sm font-bold
                transition-all duration-200 shadow-sm select-none cursor-pointer
                ${hovered
                  ? (isDark 
                     ? 'bg-transparent border-white text-white opacity-100 scale-100'
                     : 'bg-white opacity-100 scale-100')
                  : (isDark
                     ? 'opacity-0 scale-75 pointer-events-none bg-transparent border-white/30 text-white/50'
                     : 'opacity-0 scale-75 pointer-events-none bg-white border-gray-300 text-gray-400')
                }`}
              style={{
                ...(!isDark && hovered ? { borderColor: accentColor, color: accentColor } : {})
              }}
            >
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </button>
          </>
        )}
      </div>

      {/* ── Outside Quick Add Feature (OUTSIDE the resume container, inline with divider, pops on mouseover) ── */}
      {isRightAlign ? (
        /* ── Right-outside button for Main / Right Container ── */
        <div
          className="absolute top-1/2 z-40 flex items-center pointer-events-auto"
          style={{
            right: `-${pageMarginRight}px`,
            transform: 'translateX(100%) translateY(-50%)',
          }}
          onMouseEnter={() => setBtnHovered(true)}
          onMouseLeave={() => setBtnHovered(false)}
        >
          {/* Subtle connector tick from resume container's right edge to the button */}
          <div
            className="h-px border-t border-dashed transition-all duration-200"
            style={{
              width: '10px',
              borderColor: isPopped ? accentColor : '#CBD5E1',
              opacity: isPopped ? 1 : 0.3,
            }}
          />

          {/* Quick Add Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddSection();
              setBtnHovered(false);
              setHovered(false);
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
            title="Add Main Section"
            aria-label="Add main section at this divider"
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
                maxWidth: isPopped ? '120px' : '0px',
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
              {displayLabel}
            </span>
          </button>
        </div>
      ) : (
        /* ── Left-outside button for Sidebar / Left Container ── */
        <div
          className="absolute top-1/2 z-40 flex items-center pointer-events-auto"
          style={{
            left: `-${pageMarginLeft}px`,
            transform: 'translateX(-100%) translateY(-50%)',
          }}
          onMouseEnter={() => setBtnHovered(true)}
          onMouseLeave={() => setBtnHovered(false)}
        >
          {/* Quick Add Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddSection();
              setBtnHovered(false);
              setHovered(false);
            }}
            onMouseEnter={() => setBtnHovered(true)}
            onMouseLeave={() => setBtnHovered(false)}
            className="flex items-center h-6 rounded-full border cursor-pointer select-none bg-gray-900 border-white/30 text-white"
            style={{
              width: isPopped ? 'auto' : '24px',
              paddingLeft: isPopped ? '10px' : '0px',
              paddingRight: isPopped ? '10px' : '0px',
              justifyContent: isPopped ? 'flex-start' : 'center',
              borderColor: isPopped ? '#60A5FA' : 'rgba(255,255,255,0.3)',
              color: isPopped ? '#93C5FD' : '#FFFFFF',
              boxShadow: isPopped ? '0 4px 12px rgba(0,0,0,0.3)' : '0 1px 2px rgba(0,0,0,0.1)',
              transform: isPopped ? 'scale(1.05)' : 'scale(1)',
              opacity: isPopped ? 1 : 0.35,
              transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            title="Add Left Section"
            aria-label="Add left section at this divider"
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
                maxWidth: isPopped ? '120px' : '0px',
                marginLeft: isPopped ? '6px' : '0px',
                opacity: isPopped ? 1 : 0,
                transition: 'all 0.2s ease',
                overflow: 'hidden',
                whiteSpace: 'nowrap',
                fontWeight: 700,
                fontSize: '11px',
                color: '#93C5FD',
                display: 'inline-block',
              }}
            >
              {displayLabel}
            </span>
          </button>

          {/* Subtle connector tick from button to the resume container's left edge */}
          <div
            className="h-px border-t border-dashed transition-all duration-200"
            style={{
              width: '10px',
              borderColor: isPopped ? '#60A5FA' : 'rgba(255,255,255,0.25)',
              opacity: isPopped ? 1 : 0.3,
            }}
          />
        </div>
      )}

    </div>
  );
}
