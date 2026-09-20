import React from 'react';
import { Ic } from '../icons/Icons';
import { SettingsIcon } from '../ui/BuilderUI';

export interface ToolbarProps {
  onAdd: () => void;
  onDeleteSection?: () => void;
  onSettings?: () => void;
  onCalendar?: () => void;
  onAddBullet?: () => void;
  showCal?: boolean;
  hasActiveEntry?: boolean;
  extraActions?: React.ReactNode;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
}

export const Toolbar = ({ onAdd, onDeleteSection, onSettings, onCalendar, onAddBullet, showCal = true, hasActiveEntry = false, extraActions, onMoveUp, onMoveDown, isFirst, isLast }: ToolbarProps) => (
  <div className="absolute left-1/2 -translate-x-1/2 -top-10 z-40 select-none" onClick={e => e.stopPropagation()}>
    <div className="inline-flex items-center bg-white rounded-full shadow-md border border-gray-200 overflow-hidden">
      <button
        type="button"
        onMouseDown={e => { e.preventDefault(); onAdd(); }}
        onClick={e => { e.stopPropagation(); onAdd(); }}
        className="flex items-center gap-1.5 bg-brand-green hover:bg-brand-green-hover text-white font-bold text-[12px] px-3.5 py-1.5 transition-colors whitespace-nowrap cursor-pointer"
      >
        <Ic.Plus /> Entry
      </button>
      {extraActions}
      <div className="w-px h-5 bg-gray-200" />

      {!isFirst && onMoveUp && (
        <button type="button" title="Move section up" onMouseDown={e => { e.preventDefault(); onMoveUp(); }} className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 transition-colors flex items-center justify-center">
          <Ic.ChevUp />
        </button>
      )}
      {!isLast && onMoveDown && (
        <button type="button" title="Move section down" onMouseDown={e => { e.preventDefault(); onMoveDown(); }} className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 transition-colors flex items-center justify-center">
          <Ic.ChevDown />
        </button>
      )}

      <button
        type="button"
        title="Bold selected text"
        onMouseDown={e => { e.preventDefault(); document.execCommand('bold'); }}
        className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors"
      >
        <Ic.Text />
      </button>

      {showCal && (
        <button
          type="button"
          title="Pick date range"
          onMouseDown={e => { e.preventDefault(); onCalendar?.(); }}
          className="px-2.5 py-1.5 hover:bg-green-50 text-brand-green transition-colors"
        >
          <Ic.Cal />
        </button>
      )}

      <button
        type="button"
        title={hasActiveEntry ? 'Add bullet point' : 'Select an entry first'}
        onMouseDown={e => { e.preventDefault(); if (hasActiveEntry) onAddBullet?.(); }}
        className={`px-2.5 py-1.5 transition-colors ${hasActiveEntry ? 'text-gray-600 hover:bg-gray-50' : 'text-gray-300 cursor-default'}`}
      >
        <Ic.List />
      </button>

      {onDeleteSection && (
        <button
          type="button"
          title="Delete Section"
          onMouseDown={e => { e.preventDefault(); onDeleteSection(); }}
          className="px-2.5 py-1.5 transition-colors text-gray-500 hover:bg-red-50 hover:text-red-500 flex items-center justify-center"
        >
          <Ic.Trash />
        </button>
      )}

      <button
        type="button"
        title="Section settings"
        onMouseDown={e => { e.preventDefault(); onSettings?.(); }}
        className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-700 transition-colors"
      >
        <SettingsIcon />
      </button>
    </div>
  </div>
);
