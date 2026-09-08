'use client';
import React, { useState } from 'react';

interface Section { id: string; label: string; locked?: boolean; }

interface Props {
  sections: { sidebar: Section[]; main: Section[] };
  onReorder: (sidebar: Section[], main: Section[]) => void;
  onClose: () => void;
}

const LockIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
    <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
  </svg>
);

export default function RearrangeModalT1({ sections, onReorder, onClose }: Props) {
  const [sidebarItems, setSidebarItems] = useState<Section[]>(sections.sidebar);
  const [mainItems, setMainItems] = useState<Section[]>(sections.main);
  
  // Drag state: { col: 'sidebar' | 'main', index: number }
  const [dragging, setDragging] = useState<{ col: 'sidebar' | 'main', index: number } | null>(null);
  const [over, setOver] = useState<{ col: 'sidebar' | 'main', index: number } | null>(null);

  const handleDragStart = (_e: React.DragEvent, col: 'sidebar' | 'main', i: number) => {
    const item = col === 'sidebar' ? sidebarItems[i] : mainItems[i];
    if (!item.locked) setTimeout(() => setDragging({ col, index: i }), 0);
  };
  const handleDragOver = (e: React.DragEvent, col: 'sidebar' | 'main', i: number) => {
    e.preventDefault();
    const item = col === 'sidebar' ? sidebarItems[i] : mainItems[i];
    if (!item.locked && dragging?.col === col) setOver({ col, index: i });
  };
  const handleDrop = (col: 'sidebar' | 'main', i: number) => {
    if (!dragging || dragging.col !== col) return;
    const items = col === 'sidebar' ? [...sidebarItems] : [...mainItems];
    if (items[i].locked || items[dragging.index]?.locked) return;
    
    const [moved] = items.splice(dragging.index, 1);
    items.splice(i, 0, moved);
    
    if (col === 'sidebar') setSidebarItems(items);
    else setMainItems(items);
    
    setDragging(null);
    setOver(null);
  };
  const handleDragEnd = () => { setDragging(null); setOver(null); };
  const handleSave = () => { onReorder(sidebarItems, mainItems); onClose(); };

  const renderItem = (section: Section, i: number, col: 'sidebar' | 'main') => {
    const isDragging = dragging?.col === col && dragging.index === i;
    const isOver = over?.col === col && over.index === i && !isDragging;

    return (
      <div
        key={section.id}
        draggable={!section.locked}
        onDragStart={e => handleDragStart(e, col, i)}
        onDragOver={e => handleDragOver(e, col, i)}
        onDrop={() => handleDrop(col, i)}
        onDragEnd={handleDragEnd}
        className={`flex items-center gap-3 px-4 h-12 rounded-sm text-[13px] transition-all select-none mb-2
          ${section.locked ? 'bg-[#D6DCE8] text-gray-700 cursor-default' : 'bg-[#E7EEF6] text-gray-700 cursor-grab active:cursor-grabbing hover:brightness-[0.98]'}
          ${isOver ? 'border-2 border-brand-green scale-[1.02]' : 'border-2 border-transparent'}
          ${isDragging ? 'opacity-40' : 'opacity-100'}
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
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-center items-start bg-gray-900/40 backdrop-blur-sm overflow-y-auto py-12" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-4xl flex flex-col relative min-h-fit" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-6 top-6 text-gray-400 hover:text-gray-600 transition-colors text-2xl font-light z-20">✕</button>

        <div className="flex-1 p-10 pb-6 flex flex-col items-center">
          <h2 className="text-3xl font-medium text-gray-800 mb-2 text-center tracking-tight">Hold & Drag the boxes to rearrange the sections</h2>
          <p className="text-sm text-gray-400 mb-8">Page 1 of 1</p>

          <div className="bg-white w-full max-w-[600px] shadow-[0_0_20px_rgba(0,0,0,0.08)] rounded p-4 flex flex-col gap-2 relative">
            
            {/* Header placeholder (locked) */}
            <div className="flex items-center justify-center gap-3 px-4 h-8 rounded-sm text-[12px] transition-all select-none mb-2 bg-[#D6DCE8] text-gray-700 cursor-default border-2 border-transparent">
              <span className="text-gray-500 flex items-center justify-center"><LockIcon /></span>
              <span className="font-semibold text-gray-800">Header</span>
            </div>

            <div className="flex gap-4">
              {/* Sidebar Column */}
              <div className="w-[40%] flex flex-col">
                {sidebarItems.map((section, i) => renderItem(section, i, 'sidebar'))}
              </div>

              {/* Main Column */}
              <div className="w-[60%] flex flex-col">
                {mainItems.map((section, i) => renderItem(section, i, 'main'))}
              </div>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 left-0 right-0 p-6 pt-8 bg-gradient-to-t from-white via-white/95 to-transparent flex justify-center rounded-b-lg z-10 pointer-events-none">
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
