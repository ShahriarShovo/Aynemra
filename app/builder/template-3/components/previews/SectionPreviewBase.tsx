'use client';
import React from 'react';

export function SectionPreview({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full h-full overflow-hidden relative bg-white px-[18px] py-[14px] font-[system-ui,-apple-system,sans-serif] pointer-events-none select-none text-[#1f2937] box-border">
      {children}
    </div>
  );
}

export function PreviewHeading({ label, accent }: { label: string; accent?: string }) {
  const finalAccent = accent || 'var(--preview-accent, #E85C2C)';
  return (
    <div className="mb-2">
      <div className="text-[11px] font-[800] tracking-[0.1em] uppercase text-[#1f2937]">
        {label}
      </div>
      <div className="mt-1 h-[1.5px] w-full rounded-sm" style={{ background: finalAccent }} />
    </div>
  );
}
