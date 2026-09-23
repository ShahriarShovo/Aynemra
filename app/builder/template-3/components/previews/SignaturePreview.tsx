'use client';
import React from 'react';

/* Signature preview: cursive script, centered */
export function SignaturePreview() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-2">
      <span
        style={{
          fontFamily: "'Dancing Script', 'Great Vibes', 'Brush Script MT', 'Segoe Script', cursive",
          fontSize: 36,
          lineHeight: 1,
          color: '#1f2937',
          letterSpacing: '-0.01em',
        }}
      >
        Your Name
      </span>
      <div className="w-32 h-px bg-gray-300" />
      <span className="text-[9px] text-gray-400 tracking-widest uppercase">Signature</span>
    </div>
  );
}
