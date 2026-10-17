'use client';
import React, { useState } from 'react';
import { T2ResumeData } from '../types';

interface Props {
  afterIndex: number;
  data: T2ResumeData;
  onChange: (d: T2ResumeData) => void;
  isPreview: boolean;
  onAddSection?: (afterIdx: number) => void;
  accentColor?: string;
  pageMarginLeft?: number;
  isDragActive?: boolean;
  onDropHere?: (payload: { type: string; label: string }) => void;
}

export default function T2SectionDivider(props: Props) {
  const {
    accentColor = '#32B383',
    isDragActive = false,
    onDropHere,
  } = props;
  const [isDropOver, setIsDropOver] = useState(false);

  if (props.isPreview) return null;

  return (
    <div
      className="relative flex items-center justify-center w-full group/divider z-20"
      style={{ height: 0 }}
    >
      <div
        className={`absolute inset-x-0 ${isDropOver ? '-top-4 h-8' : isDragActive ? '-top-3 h-6' : '-top-2 h-4'} flex items-center justify-center z-10 transition-all ${isDragActive ? 'cursor-copy pointer-events-auto' : 'pointer-events-none'}`}
        onDragOver={(e) => {
          if (!isDragActive || !e.dataTransfer.types.includes('application/x-t1-section')) return;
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
            className="w-full h-full rounded-md border-2 border-dashed flex items-center justify-center shadow-xs pointer-events-none"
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
          <div
            className="absolute inset-x-0 top-1/2 -translate-y-1/2 border-t border-dashed transition-colors duration-150 pointer-events-none"
            style={{
              borderColor: isDragActive ? `${accentColor}80` : '#E5E7EB',
            }}
          />
        )}
      </div>
    </div>
  );
}
