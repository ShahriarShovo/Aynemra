'use client';
import React, { useState } from 'react';
import { Section } from '../types';
import { GripIcon, LockIcon } from './BuilderUI';

interface RearrangeModalProps {
  sections: Section[];
  onReorder: (sections: Section[]) => void;
  onClose: () => void;
}

export default function RearrangeModal({ sections, onReorder, onClose }: RearrangeModalProps) {
  const [items, setItems] = useState<Section[]>(sections);
  const [dragging, setDragging] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);

  const handleDragStart = (i: number) => { if (!items[i].locked) setDragging(i); };
  const handleDragOver = (e: React.DragEvent, i: number) => {
    e.preventDefault();
    if (items[i].locked) return;
    setOver(i);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-8 relative">
        <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-700 text-xl transition-colors">✕</button>

        <h2 className="text-[22px] font-bold text-gray-900 mb-2 text-center">
          Hold &amp; Drag the boxes to rearrange the sections
        </h2>
        <p className="text-center text-gray-500 text-sm mb-6">Page 1 of 1</p>

        <div className="space-y-2">
          {items.map((section, i) => (
            <div
              key={section.id}
              draggable={!section.locked}
              onDragStart={() => handleDragStart(i)}
              onDragOver={(e) => handleDragOver(e, i)}
              onDrop={() => handleDrop(i)}
              onDragEnd={handleDragEnd}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg border text-[14px] font-medium transition-all
                ${section.locked ? 'bg-[#E8EAF6] border-[#C5CAE9] text-gray-700 cursor-default' : 'bg-[#EEF2FF] border-[#C7D2FE] text-gray-700 cursor-grab active:cursor-grabbing'}
                ${over === i && dragging !== i ? 'border-brand-green bg-green-50 scale-[1.02]' : ''}
                ${dragging === i ? 'opacity-50' : 'opacity-100'}
              `}
            >
              <span className="text-gray-400">
                {section.locked ? <LockIcon /> : <GripIcon />}
              </span>
              <span className="flex-1 text-center">{section.label}</span>
            </div>
          ))}
        </div>

        <div className="flex gap-3 mt-6">
          <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
            Cancel
          </button>
          <button onClick={handleSave} className="flex-1 py-2.5 bg-brand-green hover:bg-brand-green-hover text-white rounded-lg transition-colors text-sm font-bold">
            Save Order
          </button>
        </div>
      </div>
    </div>
  );
}
