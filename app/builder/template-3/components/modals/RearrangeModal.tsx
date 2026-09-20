'use client';
import React, { useState } from 'react';
import { Section } from '../../types';

interface RearrangeModalProps {
  sections: Section[];
  onReorder: (sections: Section[]) => void;
  onClose: () => void;
}

const LockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>
);

export default function RearrangeModal({ sections, onReorder, onClose }: RearrangeModalProps) {
  const [items, setItems] = useState<Section[]>(sections);
  const [dragging, setDragging] = useState<number | null>(null);
  const [over, setOver] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, i: number) => { 
    if (!items[i].locked) {
      setTimeout(() => setDragging(i), 0);
    }
  };
  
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

  const ITEMS_PER_PAGE = 6;
  const pagesCount = Math.ceil(items.length / ITEMS_PER_PAGE) || 1;

  return (
    <div className="fixed inset-0 z-[100] flex justify-center items-start bg-gray-900/40 backdrop-blur-sm overflow-y-auto py-12" onClick={onClose}>
      <div 
        className="bg-white rounded-lg shadow-2xl w-full max-w-3xl flex flex-col relative min-h-fit"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute right-6 top-6 text-gray-400 hover:text-gray-600 transition-colors text-2xl font-light z-20">✕</button>

        <div className="flex-1 p-10 pb-6 flex flex-col items-center">
          <h2 className="text-3xl font-medium text-gray-800 mb-10 text-center tracking-tight">
            Hold & Drag the boxes to rearrange the sections
          </h2>

          <div className="flex flex-col gap-12 w-full items-center">
            {Array.from({ length: pagesCount }).map((_, pIdx) => {
              const pageItems = items.slice(pIdx * ITEMS_PER_PAGE, (pIdx + 1) * ITEMS_PER_PAGE);
              return (
                <div key={pIdx} className="w-full flex flex-col items-center">
                  <p className="text-gray-700 text-[15px] mb-3">Page {pIdx + 1} of {pagesCount}</p>
                  
                  {/* Page Container */}
                  <div className="bg-white w-full max-w-[480px] min-h-[500px] shadow-[0_0_20px_rgba(0,0,0,0.08)] rounded p-4 flex flex-col gap-2">
                    {pageItems.map((section, localIdx) => {
                      const globalIdx = pIdx * ITEMS_PER_PAGE + localIdx;
                      const isTall = section.id === 'experience' || section.id === 'projects';
                      
                      return (
                        <div
                          key={section.id}
                          draggable={!section.locked}
                          onDragStart={(e) => handleDragStart(e, globalIdx)}
                          onDragOver={(e) => handleDragOver(e, globalIdx)}
                          onDrop={() => handleDrop(globalIdx)}
                          onDragEnd={handleDragEnd}
                          className={`flex items-center gap-3 px-4 ${isTall ? 'h-36' : 'h-10'} rounded-sm text-[13px] transition-all select-none
                            ${section.locked ? 'bg-[#D6DCE8] text-gray-700 cursor-default font-normal' : 'bg-[#E7EEF6] text-gray-700 cursor-grab active:cursor-grabbing hover:brightness-[0.98] font-normal'}
                            ${over === globalIdx && dragging !== globalIdx ? 'border-2 border-brand-green scale-[1.02]' : 'border-2 border-transparent'}
                            ${dragging === globalIdx ? 'opacity-40' : 'opacity-100'}
                          `}
                        >
                          <span className="text-gray-500 text-lg w-5 flex items-center justify-center h-full">
                            {section.locked ? (
                              <LockIcon />
                            ) : (
                              <span className="tracking-widest -mt-1 opacity-60 flex flex-col gap-0.5">
                                <span className="leading-none text-[16px]">::</span>
                              </span>
                            )}
                          </span>
                          <span className="flex-1 text-center pr-5 text-gray-800">{section.label}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom fixed button area */}
        <div className="sticky bottom-0 left-0 right-0 p-6 pt-12 bg-gradient-to-t from-white via-white/95 to-transparent flex justify-center rounded-b-lg z-10 pointer-events-none">
          <div className="pointer-events-auto">
          <button 
            onClick={handleSave} 
            className="bg-[#2DC08D] hover:bg-[#25a578] text-white px-8 py-3 rounded text-[15px] font-bold shadow-lg transition-colors"
          >
            Continue Editing
          </button>
          </div>
        </div>
      </div>
    </div>
  );
}
