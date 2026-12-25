'use client';
import React, { useRef } from 'react';

// ─── Icons (same as ATS BuilderUI) ───────────────────────────────────────────
export const PlusIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);
export const TrashIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" /><path d="M14 11v6" />
  </svg>
);
export const ChevUpIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15" />
  </svg>
);
export const ChevDownIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);
export const SettingsIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
  </svg>
);
const GripIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="8" cy="6" r="1.4" /><circle cx="16" cy="6" r="1.4" />
    <circle cx="8" cy="12" r="1.4" /><circle cx="16" cy="12" r="1.4" />
    <circle cx="8" cy="18" r="1.4" /><circle cx="16" cy="18" r="1.4" />
  </svg>
);

// ─── Toggle ──────────────────────────────────────────────────────────────────
export const Toggle = ({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void; }) => (
  <button type="button" onClick={() => onChange(!checked)}
    className={`relative inline-flex items-center w-9 h-5 rounded-full transition-colors duration-200 focus:outline-none ${checked ? 'bg-brand-green' : 'bg-gray-300'}`}>
    <span className={`inline-block w-3.5 h-3.5 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${checked ? 'translate-x-4.5' : 'translate-x-1'}`} />
  </button>
);

// ─── Dark-column editable (white placeholder) ────────────────────────────────
export function EdDark({ value, onChange, placeholder, className = '', multiline = false }: {
  value: string; onChange: (v: string) => void;
  placeholder?: string; className?: string; multiline?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef(value);
  const onInput = () => {
    const v = ref.current?.innerHTML ?? '';
    if (v !== last.current) { last.current = v; onChange(v); }
  };
  React.useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value;
  }, [value]);
  return (
    <div ref={ref} contentEditable suppressContentEditableWarning onInput={onInput}
      data-placeholder={placeholder}
      className={`outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-white/25 cursor-text ${className}`}
      style={{ whiteSpace: multiline ? 'pre-wrap' : 'nowrap', minWidth: 4, display: multiline ? 'block' : 'inline-block' }}
    />
  );
}

// ─── Light-column editable (gray placeholder) ────────────────────────────────
export function EdLight({ value, onChange, placeholder, className = '', multiline = false, style }: {
  value: string; onChange: (v: string) => void;
  placeholder?: string; className?: string; multiline?: boolean; style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef(value);
  const onInput = () => {
    const v = ref.current?.innerHTML ?? '';
    if (v !== last.current) { last.current = v; onChange(v); }
  };
  React.useEffect(() => {
    if (ref.current && ref.current.innerHTML !== value) ref.current.innerHTML = value;
  }, [value]);
  return (
    <div ref={ref} contentEditable suppressContentEditableWarning onInput={onInput}
      data-placeholder={placeholder}
      className={`outline-none empty:before:content-[attr(data-placeholder)] empty:before:text-gray-300 cursor-text ${className}`}
      style={{ whiteSpace: multiline ? 'pre-wrap' : 'nowrap', minWidth: 4, display: multiline ? 'block' : 'inline-block', ...style }}
    />
  );
}

// ─── Editable section heading (dark sidebar) ─────────────────────────────────
export function SideSecHead({ label, onChange, isPreview }: { label: string; onChange: (v: string) => void; isPreview: boolean }) {
  return (
    <div className="mb-2.5" data-page-breakable data-keep-next>
      <div className="h-6 flex items-center">
        {isPreview
          ? <h3 className="text-[13px] font-bold text-white tracking-wider uppercase">{label}</h3>
          : <EdDark value={label} onChange={onChange} placeholder="Section Name"
            className="text-[13px] font-bold text-white tracking-wider uppercase" />
        }
      </div>
      <div className="mt-1 h-[2px] rounded-full" style={{ backgroundColor: 'rgba(255,255,255,0.25)' }} />
    </div>
  );
}

// ─── Editable section heading (light main) ───────────────────────────────────
export function MainSecHead({ label, onChange, accentColor, isPreview }: {
  label: string; onChange: (v: string) => void; accentColor: string; isPreview: boolean;
}) {
  return (
    <div className="mb-2.5" data-page-breakable data-keep-next>
      <div className="h-6 flex items-center">
        {isPreview
          ? <h3 className="text-[13px] font-bold text-gray-800 tracking-wider uppercase">{label}</h3>
          : <EdLight value={label} onChange={onChange} placeholder="Section Name"
            className="text-[13px] font-bold text-gray-800 tracking-wider uppercase" />
        }
      </div>
      <div className="mt-1 h-[2px] rounded-full w-full" style={{ backgroundColor: accentColor }} />
    </div>
  );
}

// ─── Section Toolbar pill (same style as ATS Toolbar) ─────────────────────────
// Shows above a section when it's active – "+ Entry | ↑ | ↓ | 🗑 | ⚙"
export function SectionToolbar({ onAddEntry, onMoveUp, onMoveDown, onDelete, onSettings, isFirst, isLast, canDelete }: {
  onAddEntry?: () => void; onMoveUp: () => void; onMoveDown: () => void;
  onDelete: () => void; onSettings?: () => void;
  isFirst: boolean; isLast: boolean; canDelete: boolean;
}) {
  return (
    <div className="absolute left-1/2 -translate-x-1/2 -top-10 z-40 select-none" onClick={e => e.stopPropagation()}>
      <div className="inline-flex items-center bg-white rounded-full shadow-md border border-gray-200 overflow-hidden">
        {onAddEntry && (
          <button type="button" onMouseDown={e => { e.preventDefault(); onAddEntry(); }}
            className="flex items-center gap-1.5 bg-brand-green hover:brightness-95 hover:bg-brand-green text-white font-bold text-[12px] px-3.5 py-1.5 transition-colors whitespace-nowrap">
            <PlusIcon /> Entry
          </button>
        )}
        <div className="w-px h-5 bg-gray-200" />
        {!isFirst && (
          <button type="button" title="Move section up" onMouseDown={e => { e.preventDefault(); onMoveUp(); }}
            className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 transition-colors flex items-center justify-center">
            <ChevUpIcon />
          </button>
        )}
        {!isLast && (
          <button type="button" title="Move section down" onMouseDown={e => { e.preventDefault(); onMoveDown(); }}
            className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 transition-colors flex items-center justify-center">
            <ChevDownIcon />
          </button>
        )}
        {canDelete && (
          <button type="button" title="Delete Section" onMouseDown={e => { e.preventDefault(); onDelete(); }}
            className="px-2.5 py-1.5 transition-colors text-gray-500 hover:bg-red-50 hover:text-red-500 flex items-center justify-center">
            <TrashIcon />
          </button>
        )}
        {onSettings && (
          <button type="button" title="Section settings" onMouseDown={e => { e.preventDefault(); onSettings(); }}
            className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-700 transition-colors">
            <SettingsIcon />
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Entry floating toolbar (same pill style as ATS Entry controls) ───────────
export function EntryToolbar({ onAddEntry, onMoveUp, onMoveDown, onDelete, isFirst, isLast }: {
  onAddEntry?: () => void; onMoveUp: () => void; onMoveDown: () => void;
  onDelete: () => void; isFirst: boolean; isLast: boolean;
}) {
  return (
    <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-30 transition-opacity" onClick={e => e.stopPropagation()}>
      <div className="pointer-events-auto inline-flex items-center bg-white rounded-full shadow-md border border-gray-200 overflow-hidden h-8">
        {onAddEntry && (
          <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onAddEntry(); }}
            className="flex items-center gap-1.5 h-full bg-brand-green hover:brightness-95 hover:bg-brand-green text-white font-bold text-[12px] px-3.5 transition-colors whitespace-nowrap">
            <PlusIcon /> Entry
          </button>
        )}
        {!isFirst && (
          <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onMoveUp(); }} title="Move up"
            className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors h-full flex items-center justify-center">
            <ChevUpIcon />
          </button>
        )}
        {!isLast && (
          <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onMoveDown(); }} title="Move down"
            className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors h-full flex items-center justify-center">
            <ChevDownIcon />
          </button>
        )}
        <div className="w-px h-5 bg-gray-200 mx-1" />
        <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onDelete(); }} title="Delete"
          className="px-2.5 py-1.5 transition-colors text-gray-500 hover:bg-red-50 hover:text-red-500 h-full flex items-center justify-center">
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}

// ─── Simple add button ─────────────────────────────────────────────────────────
export function AddBtn({ onClick, label, dark = false }: { onClick: () => void; label: string; dark?: boolean }) {
  return (
    <button onClick={e => { e.stopPropagation(); onClick(); }}
      className={`absolute -bottom-6 left-1 z-20 text-[10px] font-bold px-2.5 py-1 rounded-full border transition-all flex items-center gap-1 opacity-0 group-hover:opacity-100 ${dark ? 'border-white/30 text-white/70 hover:bg-white/10 bg-[#343e51]' : 'border-brand-green/40 text-brand-green hover:bg-brand-green/10 bg-white'
        }`}>
      + {label}
    </button>
  );
}

// ─── Draggable entry wrapper (same drag cursor/opacity as ATS Entry) ──────────
export function DraggableEntry({ index, arrKey, onReorder, children, isActive, isPreview }: {
  index: number; arrKey: string; onReorder: (f: number, t: number) => void;
  children: React.ReactNode; isActive: boolean; isPreview: boolean;
}) {
  const onDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ index, arrKey }));
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => (e.currentTarget as HTMLElement).style.opacity = '0.5', 0);
  };
  const onDragEnd = (e: React.DragEvent) => { (e.currentTarget as HTMLElement).style.opacity = '1'; };
  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    try {
      const d = JSON.parse(e.dataTransfer.getData('application/json'));
      if (d.arrKey === arrKey && d.index !== index) onReorder(d.index, index);
    } catch { }
    (e.currentTarget as HTMLElement).style.opacity = '1';
  };
  return (
    <div draggable={!isPreview} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragOver={onDragOver} onDrop={onDrop}
      className={`relative ${!isPreview ? 'cursor-move' : ''}`}>
      {/* Grip indicator on drag handle */}
      {!isPreview && !isActive && (
        <span className="absolute right-0 top-1/2 -translate-y-1/2 text-gray-300 opacity-0 hover:opacity-100 transition-opacity pr-1">
          <GripIcon />
        </span>
      )}
      {children}
    </div>
  );
}

// ─── Section wrapper (same active/hover border as ATS secCls) ─────────────────
export function SectionWrapper({ id, isActive, isPreview, children, onClick }: {
  id: string; isActive: boolean; isPreview: boolean; children: React.ReactNode; onClick: () => void;
}) {
  return (
    <div
      onClick={e => { e.stopPropagation(); onClick(); }}
      className={`sec-wrapper group mt-5 relative rounded-lg border border-transparent transition-all duration-200
        ${!isPreview && isActive ? 'active-section-style border-brand-green/30 bg-green-50/10 z-20' : ''}
        ${!isPreview && !isActive ? 'hover:border-gray-200' : ''}
      `}
    >
      {children}
    </div>
  );
}

import DatePickerModal from '../../template-3/components/modals/DatePickerModal';

// ─── Date Picker Field ─────────────────────────────────────────────────────────
export function T1DatePeriodField({
  value,
  onChange,
  accentColor,
  isPreview,
}: {
  value: string;
  onChange: (v: string) => void;
  accentColor: string;
  isPreview: boolean;
}) {
  const [pickerOpen, setPickerOpen] = React.useState(false);

  React.useEffect(() => {
    if (!pickerOpen) return;
    const handleClose = () => setPickerOpen(false);
    window.addEventListener('close-all-date-pickers', handleClose);
    return () => window.removeEventListener('close-all-date-pickers', handleClose);
  }, [pickerOpen]);

  const togglePicker = () => {
    if (isPreview) return;
    if (!pickerOpen) {
      window.dispatchEvent(new CustomEvent('close-all-date-pickers'));
      setPickerOpen(true);
    } else {
      setPickerOpen(false);
    }
  };

  return (
    <div
      className={`relative shrink-0 flex items-center group/date ${pickerOpen ? 'z-[100]' : ''}`}
      data-picker-open={pickerOpen ? 'true' : undefined}
    >
      <div
        className="cursor-pointer"
        onClick={togglePicker}
      >
        <EdLight
          value={value}
          onChange={onChange}
          placeholder="Date"
          className="text-[9px] shrink-0"
          style={{ color: accentColor }}
        />
      </div>
      {pickerOpen && !isPreview && (
        <DatePickerModal
          align="right"
          initialValue={value}
          onConfirm={(v) => { onChange(v); setPickerOpen(false); }}
          onClose={() => setPickerOpen(false)}
        />
      )}
    </div>
  );
}