import React from 'react';
import { Ic } from '../icons/Icons';
import { SettingsIcon } from '../ui/BuilderUI';

export type EntryProps = {
  id: string;
  index?: number;
  active: string | null;
  onActivate: (id: string) => void;
  children: React.ReactNode;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDelete?: () => void;
  canDelete?: boolean;
  onDateOpen?: () => void;
  onTextDecorate?: (cmd: string) => void;
  onSettings?: () => void;
  arrKey?: string;
  onReorder?: (fromIndex: number, toIndex: number) => void;
  isPreviewMode?: boolean;
  onAddEntry?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  onGlobeClick?: (e: React.MouseEvent) => void;
  globeActive?: boolean;
};

export const DraggableEntry = ({ id, index, active, onActivate, children, onMoveUp, onMoveDown, onDelete, canDelete = true, onDateOpen, onTextDecorate, onSettings, arrKey, onReorder, isPreviewMode, onAddEntry, isFirst, isLast, onGlobeClick, globeActive }: EntryProps) => {
  const visible = !isPreviewMode && active === id;
  const isDraggable = index !== undefined && arrKey !== undefined && onReorder !== undefined;

  const handleDragStart = (e: React.DragEvent) => {
    if (isDraggable) {
      e.dataTransfer.setData('application/json', JSON.stringify({ index, arrKey }));
      e.dataTransfer.effectAllowed = 'move';
      setTimeout(() => { (e.target as HTMLElement).style.opacity = '0.5'; }, 0);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (isDraggable) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    if (isDraggable) {
      e.preventDefault();
      const dataStr = e.dataTransfer.getData('application/json');
      if (dataStr) {
        try {
          const payload = JSON.parse(dataStr);
          if (payload.arrKey === arrKey && payload.index !== index) {
            onReorder(payload.index, index!);
          }
        } catch (err) { }
      }
      (e.currentTarget as HTMLElement).style.opacity = '1';
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    if (isDraggable) (e.target as HTMLElement).style.opacity = '1';
  };

  return (
    <div
      onClick={e => { if (!isPreviewMode) { e.stopPropagation(); onActivate(id); } }}
      data-entry-id={id}
      draggable={isDraggable}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onDragEnd={handleDragEnd}
      data-page-breakable
      className={`relative mb-2 ${!isPreviewMode ? 'group cursor-move' : ''}`}
    >
      {!isPreviewMode && (
        <div className={`absolute -inset-1.5 rounded border pointer-events-none transition-all z-0 ${active === id ? 'border-brand-green/60 bg-green-50/30' : 'border-transparent group-hover:border-gray-200 group-hover:bg-gray-50/40'}`} />
      )}
      {/* Floating entry controls (up/down/delete etc) - visible only when entry is active (clicked) */}
      {visible && (
        <div className={`absolute -top-10 left-1/2 -translate-x-1/2 z-30 transition-opacity ${visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
          <div className="pointer-events-auto inline-flex items-center bg-white rounded-full shadow-md border border-gray-200 overflow-hidden h-8">
            {onAddEntry && (
              <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onAddEntry(); }} className="flex items-center gap-1.5 h-full bg-brand-green hover:bg-brand-green-hover text-white font-bold text-[12px] px-3.5 transition-colors whitespace-nowrap">
                <Ic.Plus /> Entry
              </button>
            )}
            {!isFirst && onMoveUp && (
              <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onMoveUp?.(); }} title="Move up" className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors h-full flex items-center justify-center">
                <Ic.ChevUp />
              </button>
            )}
            {!isLast && onMoveDown && (
              <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onMoveDown?.(); }} title="Move down" className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors h-full flex items-center justify-center">
                <Ic.ChevDown />
              </button>
            )}
            <div className="w-px h-5 bg-gray-200 mx-1" />
            <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onTextDecorate?.('bold'); }} title="Bold" className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors h-full flex items-center justify-center">
              <Ic.Text />
            </button>
            {onGlobeClick && (
              <button
                type="button"
                onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onGlobeClick(e); }}
                title="Select Social Network"
                className={`px-2.5 py-1.5 transition-colors h-full flex items-center justify-center ${globeActive ? 'bg-brand-green/10 text-brand-green' : 'hover:bg-gray-50 text-gray-500 hover:text-gray-800'}`}
              >
                <Ic.Globe />
              </button>
            )}
            {onDateOpen && (
              <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onDateOpen(); }} title="Date period" className="px-2.5 py-1.5 hover:bg-green-50 text-brand-green transition-colors h-full flex items-center justify-center">
                <Ic.Cal />
              </button>
            )}
            {canDelete && (
              <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onDelete?.(); }} title="Delete" className="px-2.5 py-1.5 transition-colors text-gray-500 hover:bg-red-50 hover:text-red-500 h-full flex items-center justify-center">
                <Ic.Trash />
              </button>
            )}
            <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onSettings?.(); }} title="Settings" className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-700 transition-colors h-full flex items-center justify-center">
              <SettingsIcon />
            </button>
          </div>
        </div>
      )}

      {children}
    </div>
  );
};
