'use client';
import React from 'react';

const MouseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 3l12 12h-6l-6 6V3z" />
  </svg>
);

const ZoomInIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/>
  </svg>
);

const ZoomOutIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/>
  </svg>
);

interface CanvasToolbarProps {
  zoom: number;
  setZoom: (z: number | ((prev: number) => number)) => void;
  mode?: 'select' | 'pan';
  setMode?: (m: 'select' | 'pan') => void;
}

export default function CanvasToolbar({ zoom, setZoom, mode, setMode }: CanvasToolbarProps) {
  return (
    <div className="fixed bottom-6 right-20 z-40 flex items-center gap-1.5 bg-white border border-gray-200 shadow-xl rounded-full p-2 print:hidden backdrop-blur-sm bg-white/90">
      
      {/* Static Select Indicator */}
      <div className="flex items-center justify-center p-1.5 rounded-full bg-gray-100 text-brand-green ml-1">
        <MouseIcon />
      </div>

      <div className="w-px h-6 bg-gray-200 mx-1"></div>

      {/* Zoom Controls */}
      <div className="flex items-center gap-2 px-1">
        <button 
          onClick={() => setZoom(z => Math.max(z - 0.1, 0.5))}
          className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
          title="Zoom Out"
        >
          <ZoomOutIcon />
        </button>
        
        <span className="text-[13px] font-bold text-gray-700 min-w-[3ch] text-center">
          {Math.round(zoom * 100)}%
        </span>

        <button 
          onClick={() => setZoom(z => Math.min(z + 0.1, 2))}
          className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors"
          title="Zoom In"
        >
          <ZoomInIcon />
        </button>
      </div>
    </div>
  );
}
