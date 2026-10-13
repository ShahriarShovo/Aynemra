'use client';
import React, { useState, useCallback } from 'react';
import { SectionDragData } from './SectionsPaletteSidebar';

interface DropZoneProps {
  target: 'main' | 'sidebar';
  accentColor: string;
  onDrop: (data: SectionDragData, target: 'main' | 'sidebar') => void;
  children: React.ReactNode;
  /** Whether a drag is currently in progress (from palette) */
  isDragActive: boolean;
}

/**
 * Wraps a canvas column (main or sidebar) and shows a translucent drop-indicator
 * overlay while a section card is being dragged from the palette.
 */
export default function CanvasDropZone({
  target,
  accentColor,
  onDrop,
  children,
  isDragActive,
}: DropZoneProps) {
  const [isOver, setIsOver] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    if (!e.dataTransfer.types.includes('application/x-section-palette')) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
    setIsOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    // Only clear if leaving the zone itself, not a child
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsOver(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsOver(false);
    const raw = e.dataTransfer.getData('application/x-section-palette');
    if (!raw) return;
    try {
      const data: SectionDragData = JSON.parse(raw);
      onDrop(data, target);
    } catch {}
  }, [onDrop, target]);

  return (
    <div
      className="relative"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{ flex: target === 'main' ? 1 : undefined }}
    >
      {children}

      {/* Drop overlay — only shown when dragging */}
      {isDragActive && (
        <div
          className="absolute inset-0 pointer-events-none rounded-sm transition-all duration-150 z-[200]"
          style={{
            border: `2px dashed ${accentColor}`,
            backgroundColor: isOver ? `${accentColor}22` : `${accentColor}08`,
            opacity: isOver ? 1 : 0.6,
          }}
        >
          {isOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 pointer-events-none">
              <div
                className="px-3 py-1.5 rounded-full text-white text-[11px] font-semibold shadow-lg"
                style={{ backgroundColor: accentColor }}
              >
                Drop here → {target === 'main' ? 'Main Column' : 'Sidebar Column'}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
