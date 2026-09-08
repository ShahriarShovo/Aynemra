'use client';
import React, { useState } from 'react';

interface Section { id: string; label: string; locked?: boolean; }

interface Props {
  sections: Section[];
  onReorder: (sections: Section[]) => void;
  onClose: () => void;
}

const LockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

export default function RearrangeModalT2({ sections, onReorder, onClose }: Props) {
  const [items, setItems] = useState<Section[]>(sections);
  const [dragging, setDragging] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, i: number) => {
    if (!items[i].locked) setTimeout(() => setDragging(i), 0);
  };
  const handleDragOver = (e: React.DragEvent, i: number) => {
    e.preventDefault();
    if (!items[i].locked) setOver(i);
  };
  const handleDrop = (i: number) => {
    if (dragging === null || items[i].locked || items[dragging]?.locked) return;
    const reordered = [...items];
    const [moved] = reordered.splice(dragging, 1);
    reordered.splice(i, 0, moved);
    setItems(reordered);
    setDragging(null);
    setOver(null);
  };
  const handleDragEnd = () => { setDragging(null); setOver(null); };
  const handleSave = () => { onReorder(items); onClose(); };

  return (
    <div className="fixed inset-0 z-[100] flex justify-center items-start bg-gray-900/40 backdrop-blur-sm overflow-y-auto py-12" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl flex flex-col relative" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-6 top-6 text-gray-400 hover:text-gray-600 text-2xl font-light z-20">✕</button>

        <div className="p-10 pb-6 flex flex-col items-center">
          <h2 className="text-3xl font-medium text-gray-800 mb-2 text-center tracking-tight">
            Hold & Drag the boxes to rearrange the sections
          </h2>
          <p className="text-sm text-gray-400 mb-8">Page 1 of 1</p>

          <div className="bg-white w-full max-w-[480px] shadow-[0_0_20px_rgba(0,0,0,0.08)] rounded p-4 flex flex-col gap-2">
            {/* Header (locked) */}
            <div className="flex items-center gap-3 px-4 h-10 rounded-sm text-[13px] select-none mb-1 bg-[#D6DCE8] text-gray-700 cursor-default border-2 border-transparent">
              <span className="text-gray-500 w-5 flex items-center justify-center"><LockIcon /></span>
              <span className="flex-1 text-center pr-5 text-gray-800">Header + Summary</span>
            </div>

            {items.map((section, i) => (
              <div
                key={section.id}
                draggable={!section.locked}
                onDragStart={e => handleDragStart(e, i)}
                onDragOver={e => handleDragOver(e, i)}
                onDrop={() => handleDrop(i)}
                onDragEnd={handleDragEnd}
                className={`flex items-center gap-3 px-4 h-10 rounded-sm text-[13px] transition-all select-none
                  ${section.locked
                    ? 'bg-[#D6DCE8] text-gray-700 cursor-default'
                    : 'bg-[#E7EEF6] text-gray-700 cursor-grab active:cursor-grabbing hover:brightness-[0.98]'}
                  ${over === i && dragging !== i ? 'border-2 border-brand-green scale-[1.02]' : 'border-2 border-transparent'}
                  ${dragging === i ? 'opacity-40' : 'opacity-100'}
                `}
              >
                <span className="text-gray-500 text-lg w-5 flex items-center justify-center">
                  {section.locked
                    ? <LockIcon />
                    : <span className="tracking-widest -mt-1 opacity-60 text-[16px]">::</span>
                  }
                </span>
                <span className="flex-1 text-center pr-5 text-gray-800">{section.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="sticky bottom-0 p-6 pt-8 bg-gradient-to-t from-white via-white/95 to-transparent flex justify-center rounded-b-lg pointer-events-none">
          <div className="pointer-events-auto">
            <button onClick={handleSave} className="bg-[#2DC08D] hover:bg-[#25a578] text-white px-8 py-3 rounded text-[15px] font-bold shadow-lg transition-colors">
              Continue Editing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
