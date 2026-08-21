'use client';
import React, { useRef } from 'react';

// ─── Shared Icon Components ─────────────────────────────────────────────────
export const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
export const TrashIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
  </svg>
);
export const MoveIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/>
    <line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/>
  </svg>
);
export const TextIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>
  </svg>
);
export const CalendarIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);
export const SettingsIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
);
export const ChevronDownIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);
export const GripIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="5" r="1" fill="currentColor"/><circle cx="15" cy="5" r="1" fill="currentColor"/>
    <circle cx="9" cy="12" r="1" fill="currentColor"/><circle cx="15" cy="12" r="1" fill="currentColor"/>
    <circle cx="9" cy="19" r="1" fill="currentColor"/><circle cx="15" cy="19" r="1" fill="currentColor"/>
  </svg>
);
export const LockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

// ─── Toggle Switch ──────────────────────────────────────────────────────────
interface ToggleProps { checked: boolean; onChange: (v: boolean) => void; }
export const Toggle = ({ checked, onChange }: ToggleProps) => (
  <button
    onClick={() => onChange(!checked)}
    className={`relative inline-flex items-center w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${checked ? 'bg-brand-green' : 'bg-gray-300'}`}
  >
    <span className={`inline-block w-5 h-5 bg-white rounded-full shadow transform transition-transform duration-200 ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
  </button>
);

// ─── Section Floating Toolbar ───────────────────────────────────────────────
interface SectionToolbarProps {
  label: string;
  onAddEntry: () => void;
  onDelete: () => void;
  onSettings: () => void;
  showTextFormat?: boolean;
  showCalendar?: boolean;
}
export const SectionToolbar = ({
  label, onAddEntry, onDelete, onSettings, showTextFormat = true, showCalendar = true
}: SectionToolbarProps) => (
  <div className="flex items-center justify-center my-2 select-none">
    <div className="flex items-center gap-0 bg-white rounded-full shadow-md border border-gray-200 overflow-hidden">
      <button
        onClick={onAddEntry}
        className="flex items-center gap-1.5 bg-brand-green hover:bg-brand-green-hover text-white font-bold text-[13px] px-4 py-2 transition-colors"
      >
        <PlusIcon /> Entry
      </button>
      <div className="w-px h-6 bg-gray-200" />
      <button className="px-3 py-2 hover:bg-gray-50 text-gray-500 transition-colors"><ChevronDownIcon /></button>
      {showTextFormat && <button className="px-3 py-2 hover:bg-gray-50 text-gray-500 transition-colors"><TextIcon /></button>}
      {showCalendar && <button className="px-3 py-2 hover:bg-gray-50 text-gray-500 transition-colors"><CalendarIcon /></button>}
      <button onClick={onDelete} className="px-3 py-2 hover:bg-gray-50 text-gray-500 transition-colors"><TrashIcon /></button>
      <button onClick={onSettings} className="px-3 py-2 hover:bg-gray-50 text-gray-500 transition-colors"><SettingsIcon /></button>
    </div>
  </div>
);

// ─── Inline Editable Field ──────────────────────────────────────────────────
interface EditableProps {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
  multiline?: boolean;
}

export const Editable = ({ value, onChange, placeholder, className = '', multiline = false }: EditableProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  // Track whether the current value came from user typing (so we don't reset cursor)
  const isUserTyping = useRef(false);

  // Set initial content on mount only — never overwrite while user is typing
  React.useEffect(() => {
    if (ref.current) {
      ref.current.innerText = value;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync external value changes (e.g. "Add Entry" resets) but NOT while user is typing
  React.useEffect(() => {
    if (ref.current && !isUserTyping.current) {
      const current = ref.current.innerText;
      if (current !== value) {
        ref.current.innerText = value;
      }
    }
  }, [value]);

  const handleInput = () => {
    isUserTyping.current = true;
    if (ref.current) onChange(ref.current.innerText);
    // Reset flag after a tick so external value syncs still work
    setTimeout(() => { isUserTyping.current = false; }, 0);
  };

  const sharedProps = {
    ref,
    contentEditable: true as const,
    suppressContentEditableWarning: true,
    onInput: handleInput,
    'data-placeholder': placeholder,
    dir: 'ltr' as const,
  };

  if (multiline) {
    return (
      <span
        {...sharedProps}
        className={`outline-none cursor-text empty:before:content-[attr(data-placeholder)] empty:before:opacity-40 ${className}`}
      />
    );
  }
  return (
    <span
      {...sharedProps}
      className={`outline-none cursor-text empty:before:content-[attr(data-placeholder)] empty:before:opacity-40 whitespace-nowrap ${className}`}
    />
  );
};

// ─── Section Heading with divider ──────────────────────────────────────────
export const SectionHeading = ({ children }: { children: React.ReactNode }) => (
  <div className="mb-2">
    <h3 className="text-[11px] font-bold text-center text-gray-700 tracking-widest uppercase mb-1">{children}</h3>
    <div className="border-b border-gray-400" />
  </div>
);
