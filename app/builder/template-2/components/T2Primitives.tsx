'use client';
import React, { useRef } from 'react';

// ─── Micro Icons ───────────────────────────────────────────────────────────────
export const PlusIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
  </svg>
);
export const TrashIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
    <path d="M10 11v6"/><path d="M14 11v6"/>
  </svg>
);
export const ChevUpIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15"/>
  </svg>
);
export const ChevDownIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);
export const SettingsIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
);
const GripIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
    <circle cx="8" cy="6" r="1.4"/><circle cx="16" cy="6" r="1.4"/>
    <circle cx="8" cy="12" r="1.4"/><circle cx="16" cy="12" r="1.4"/>
    <circle cx="8" cy="18" r="1.4"/><circle cx="16" cy="18" r="1.4"/>
  </svg>
);

// ─── Inline Editable (light background) ─────────────────────────────────────
export function Ed7({ value, onChange, placeholder, className = '', multiline = false, style }: {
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

// ─── Section Header (bordered box, centered, bold uppercase) ─────────────────
export function T2SectionHead({ label, onChange }: {
  label: string; onChange: (v: string) => void;
}) {
  return (
    <div className="t2-sec-head border border-black mb-2.5 py-1.5 text-center" data-page-breakable data-keep-next>
      {/* editor আর preview-এ একই element, তাই উচ্চতাও একই */}
      <Ed7 value={label} onChange={onChange} placeholder="SECTION TITLE" style={{ display: 'block' }}
        className="t2-sec-head-text text-[13px] font-black text-black tracking-wider uppercase" />
    </div>
  );
}

// ─── Section Toolbar (pill) ───────────────────────────────────────────────────
export function T2SectionToolbar({ onAddEntry, onMoveUp, onMoveDown, onDelete, onSettings, isFirst, isLast, canDelete }: {
  onAddEntry?: () => void; onMoveUp: () => void; onMoveDown: () => void;
  onDelete: () => void; onSettings?: () => void;
  isFirst: boolean; isLast: boolean; canDelete: boolean;
}) {
  return (
    <div className="absolute left-1/2 -translate-x-1/2 -top-10 z-40 select-none" onClick={e => e.stopPropagation()}>
      <div className="inline-flex items-center bg-white rounded-full shadow-md border border-gray-200 overflow-hidden">
        {onAddEntry && (
          <button type="button" onMouseDown={e => { e.preventDefault(); onAddEntry(); }}
            className="flex items-center gap-1.5 hover:brightness-95 text-white font-bold text-[12px] px-3.5 py-1.5 transition-colors whitespace-nowrap"
            style={{ backgroundColor: 'var(--accent-color)' }}>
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

// ─── Entry Floating Toolbar ───────────────────────────────────────────────────
export function T2EntryToolbar({ onAddEntry, onMoveUp, onMoveDown, onDelete, isFirst, isLast }: {
  onAddEntry?: () => void; onMoveUp: () => void; onMoveDown: () => void;
  onDelete: () => void; isFirst: boolean; isLast: boolean;
}) {
  return (
    <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-30" onClick={e => e.stopPropagation()}>
      <div className="pointer-events-auto inline-flex items-center bg-white rounded-full shadow-md border border-gray-200 overflow-hidden h-8">
        {onAddEntry && (
          <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onAddEntry(); }}
            className="flex items-center gap-1.5 h-full hover:brightness-95 text-white font-bold text-[12px] px-3.5 transition-colors whitespace-nowrap"
            style={{ backgroundColor: 'var(--accent-color)' }}>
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

// ─── Draggable Entry Wrapper ──────────────────────────────────────────────────
export function T2DraggableEntry({ index, arrKey, onReorder, children, isActive, isPreview, breakable }: {
  index: number; arrKey: string; onReorder: (f: number, t: number) => void;
  children: React.ReactNode; isActive: boolean; isPreview: boolean;
  /** পুরো entry এক page-এ রাখতে */
  breakable?: boolean;
}) {
  const onDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData('application/json', JSON.stringify({ index, arrKey }));
    e.dataTransfer.effectAllowed = 'move';
    const target = e.currentTarget as HTMLElement;
    setTimeout(() => { if (target) target.style.opacity = '0.5'; }, 0);
  };
  const onDragEnd = (e: React.DragEvent) => { (e.currentTarget as HTMLElement).style.opacity = '1'; };
  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    try {
      const d = JSON.parse(e.dataTransfer.getData('application/json'));
      if (d.arrKey === arrKey && d.index !== index) onReorder(d.index, index);
    } catch {}
    (e.currentTarget as HTMLElement).style.opacity = '1';
  };
  return (
    <div draggable={!isPreview} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragOver={onDragOver} onDrop={onDrop}
      data-page-breakable={breakable ? '' : undefined}
      className={`relative ${!isPreview ? 'cursor-move' : ''}`}>
      {!isPreview && !isActive && (
        <span className="absolute right-0 top-2 text-gray-300 opacity-0 hover:opacity-100 transition-opacity pr-0.5">
          <GripIcon />
        </span>
      )}
      {children}
    </div>
  );
}

// ─── Section Wrapper (active / hover highlight) ───────────────────────────────
export function T2SectionWrapper({ isActive, isPreview, children, onClick }: {
  isActive: boolean; isPreview: boolean; children: React.ReactNode; onClick: () => void;
}) {
  return (
    <div onClick={e => { e.stopPropagation(); onClick(); }}
      className={`sec-wrapper relative rounded transition-all duration-150
        ${!isPreview && isActive ? 'border border-brand-green/30 bg-green-50/10 z-50' : 'border border-transparent z-0'}
        ${!isPreview && !isActive ? 'hover:border-gray-200' : ''}
      `}>
      {children}
    </div>
  );
}

// ─── Date Picker Field (shared DatePickerModal) ───────────────────────────────
import DatePickerModal from '../../template-3/components/modals/DatePickerModal';

export function T2DateField({ value, onChange, isPreview }: {
  value: string; onChange: (v: string) => void; isPreview: boolean;
}) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    const handleClose = () => setOpen(false);
    window.addEventListener('close-all-date-pickers', handleClose);
    return () => window.removeEventListener('close-all-date-pickers', handleClose);
  }, [open]);

  const toggleOpen = () => {
    if (isPreview) return;
    if (!open) {
      window.dispatchEvent(new CustomEvent('close-all-date-pickers'));
      setOpen(true);
    } else {
      setOpen(false);
    }
  };

  return (
    <div className="relative shrink-0 group/date">
      <div className="cursor-pointer" onClick={toggleOpen}>
        <Ed7 value={value} onChange={onChange} placeholder="Date period"
          className="text-[10px] text-gray-600 text-right shrink-0" />
      </div>
      {open && !isPreview && (
        <DatePickerModal align="right" initialValue={value}
          onConfirm={v => { onChange(v); setOpen(false); }}
          onClose={() => setOpen(false)} />
      )}
    </div>
  );
}

// ─── Add Button ───────────────────────────────────────────────────────────────
export function T2AddBtn({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button onClick={e => { e.stopPropagation(); onClick(); }}
      className="text-[10px] font-bold px-2.5 py-1 rounded-full border border-gray-300 text-gray-500 hover:bg-gray-100 transition-all mt-1 flex items-center gap-1">
      + {label}
    </button>
  );
}
