'use client';
import React, { useRef, useState } from 'react';

// ─── Icons ───────────────────────────────────────────────────────────────────
export const PlusIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
export const TrashIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/>
  </svg>
);
export const MoveIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/>
    <polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/>
    <line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/>
  </svg>
);
export const SettingsIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
);
export const GripIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9"  cy="5"  r="1" fill="currentColor"/>
    <circle cx="15" cy="5"  r="1" fill="currentColor"/>
    <circle cx="9"  cy="12" r="1" fill="currentColor"/>
    <circle cx="15" cy="12" r="1" fill="currentColor"/>
    <circle cx="9"  cy="19" r="1" fill="currentColor"/>
    <circle cx="15" cy="19" r="1" fill="currentColor"/>
  </svg>
);
export const LockIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);
export const ChevronDownIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

// ─── Toggle ──────────────────────────────────────────────────────────────────
interface ToggleProps { checked: boolean; onChange: (v: boolean) => void; }
export const Toggle = ({ checked, onChange }: ToggleProps) => (
  <button
    onClick={() => onChange(!checked)}
    className={`relative inline-flex items-center w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${checked ? 'bg-brand-green' : 'bg-gray-300'}`}
  >
    <span className={`inline-block w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0.5'}`}/>
  </button>
);

// ─── Inline Editable Field ────────────────────────────────────────────────────
interface EditableProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  multiline?: boolean;
  /** When true, renders a subtle animated bottom-border on focus */
  showFocusLine?: boolean;
  onClick?: () => void;
}

export const Editable = ({
  value, onChange, placeholder, className = '', multiline = false, showFocusLine = false, onClick
}: EditableProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isUserTyping = useRef(false);
  const [focused, setFocused] = useState(false);

  // Set initial content once on mount
  React.useEffect(() => {
    if (ref.current) ref.current.innerHTML = value;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external value changes without stomping cursor
  React.useEffect(() => {
    if (ref.current && !isUserTyping.current) {
      if (ref.current.innerHTML !== value) ref.current.innerHTML = value;
    }
  }, [value]);

  const handleInput = () => {
    isUserTyping.current = true;
    if (ref.current) onChange(ref.current.innerHTML);
    setTimeout(() => { isUserTyping.current = false; }, 0);
  };

  const inner = (
    <span
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      onInput={handleInput}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      onClick={onClick}
      data-placeholder={placeholder}
      dir="ltr"
      className={`
        outline-none cursor-text
        empty:before:content-[attr(data-placeholder)] empty:before:text-gray-300
        transition-colors duration-150
        ${multiline ? '' : 'whitespace-nowrap'}
        ${showFocusLine ? '' : className}
      `}
    />
  );

  if (!showFocusLine) return inner;

  // Layout classes (flex-1 / shrink-0 / text-right) must live on the wrapper,
  // not a w-full inner box — otherwise location/date drop below instead of sitting on the right.
  return (
    <span className={`relative inline-block ${className}`}>
      {inner}
      <span
        className={`absolute bottom-0 left-0 h-[1.5px] bg-brand-green rounded-full transition-all duration-200 ${focused ? 'w-full opacity-100' : 'w-0 opacity-0'}`}
      />
    </span>
  );
};

// ─── Section Heading (static, accepts children) ──────────────────────────────
export const SectionHeading = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-2">
    <div className="text-center py-0.5">
      {children}
    </div>
    <div className="border-b border-gray-400"/>
  </div>
);
