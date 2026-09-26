'use client';
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';

interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: { type: 'text' | 'image'; content: string; font?: string; page: string; pos: { x: number; y: number; w: number; h: number } }) => void;
  pageCount?: number;
  resumePreview?: React.ReactNode;
}

export default function SignatureModal({ isOpen, onClose, onSave, pageCount = 1, resumePreview }: SignatureModalProps) {
  const [mounted, setMounted] = useState(false);
  const [sigType, setSigType] = useState<'image' | 'text'>('image');
  const [imageContent, setImageContent] = useState<string>('');
  const [textContent, setTextContent] = useState<string>('Your signature');
  const [selectedFont, setSelectedFont] = useState<string>('font-dancing');
  const [pageSelection, setPageSelection] = useState('All pages');
  const [showPreview, setShowPreview] = useState(true);
  
  // Drag and resize state
  const [pos, setPos] = useState({ x: 200, y: 300 });
  const [size, setSize] = useState({ width: 100, height: 45 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStart = useRef({ x: 0, y: 0, posX: 0, posY: 0, startW: 0, startH: 0 });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'auto';
    return () => { document.body.style.overflow = 'auto'; };
  }, [isOpen]);


  const fonts = [
    { id: 'font-dancing', family: '"Dancing Script", cursive' },
    { id: 'font-pacifico', family: '"Pacifico", cursive' },
    { id: 'font-caveat', family: '"Caveat", cursive' },
    { id: 'font-satisfy', family: '"Satisfy", cursive' },
  ];

  const handleUploadClick = () => {
    setSigType('image');
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = ev => setImageContent(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    const scaleFactor = 794 / 450;
    onSave({
      type: sigType,
      content: sigType === 'image' ? imageContent : textContent,
      font: sigType === 'text' ? selectedFont : undefined,
      page: pageSelection,
      pos: {
        x: pos.x * scaleFactor,
        y: pos.y * scaleFactor,
        w: size.width * scaleFactor,
        h: size.height * scaleFactor
      }
    });
    onClose();
  };

  const handlePointerDownDrag = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.no-drag')) return;
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = { ...dragStart.current, x: e.clientX, y: e.clientY, posX: pos.x, posY: pos.y };
  };

  const handlePointerDownResize = (e: React.PointerEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsResizing(true);
    dragStart.current = { ...dragStart.current, x: e.clientX, y: e.clientY, startW: size.width, startH: size.height };
  };

  useEffect(() => {
    const handlePointerMove = (e: PointerEvent) => {
      if (isDragging) {
        const dx = e.clientX - dragStart.current.x;
        const dy = e.clientY - dragStart.current.y;
        setPos({ x: dragStart.current.posX + dx, y: dragStart.current.posY + dy });
      } else if (isResizing) {
        const dx = e.clientX - dragStart.current.x;
        const dy = e.clientY - dragStart.current.y;
        setSize({ width: Math.max(40, dragStart.current.startW + dx), height: Math.max(20, dragStart.current.startH + dy) });
      }
    };
    const handlePointerUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };
    if (isDragging || isResizing) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    }
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging, isResizing]);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-gray-900/60 p-4">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-[900px] max-h-[90vh] flex flex-col overflow-hidden">
        
        {/* Header Message */}
        <div className="p-5 border-b border-gray-200">
          <p className="text-gray-700 text-[15px]">
            Once uploaded, you can <strong>move, resize,</strong> and <strong>rotate</strong> your signature to position it exactly how you want on your resume.
          </p>
        </div>

        {/* Main Content */}
        <div className="flex flex-1 min-h-0 overflow-y-auto bg-gray-50/50">
          
          {/* Left Preview Pane */}
          <div className="flex-1 p-6 border-r border-gray-200 flex justify-center items-start bg-gray-50 overflow-auto">
            {showPreview ? (
               <div className="w-[450px] h-[636px] shrink-0 bg-white shadow-sm border border-gray-200 relative overflow-hidden">
                 {resumePreview ? (
                   <div className="absolute top-0 left-0 opacity-80 pointer-events-none origin-top-left" style={{ transform: `scale(${450 / 794})` }}>
                     {resumePreview}
                   </div>
                 ) : (
                   /* Fake Resume Placeholder matching the user's wireframe */
                   <div className="w-full h-full flex flex-col p-8 opacity-80 pointer-events-none select-none">
                      <div className="w-[40%] h-8 bg-[#8a94b5] rounded-[2px] mb-6" />
                      <div className="w-full h-2.5 bg-[#e2e8f0] rounded-[2px] mb-3" />
                      <div className="w-full h-2.5 bg-[#e2e8f0] rounded-[2px] mb-3" />
                      <div className="w-[70%] h-2.5 bg-[#e2e8f0] rounded-[2px] mb-8" />
                      
                      <div className="w-[30%] h-5 bg-[#bec5d2] rounded-[2px] mb-4" />
                      <div className="w-full h-2.5 bg-[#e2e8f0] rounded-[2px] mb-3" />
                      <div className="w-full h-2.5 bg-[#e2e8f0] rounded-[2px] mb-3" />
                   </div>
                 )}
                 
                 {/* Floating Signature Preview Box */}
                 <div 
                   onPointerDown={handlePointerDownDrag}
                   className={`absolute border flex items-center justify-center bg-white cursor-move ${isDragging ? 'border-indigo-600 shadow-md' : 'border-[#5c5cff]'}`}
                   style={{ left: pos.x, top: pos.y, width: size.width, height: size.height, touchAction: 'none' }}
                 >
                    {/* Delete Icon */}
                    <div 
                      className="absolute -top-3.5 -right-3.5 w-7 h-7 bg-white border border-[#e2e8f0] rounded-full flex items-center justify-center shadow-sm cursor-pointer no-drag hover:bg-gray-50"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (sigType === 'image') setImageContent('');
                        else setTextContent('');
                      }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#71717a" strokeWidth="1.5"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6"/></svg>
                    </div>
                    {/* Rotate Icon */}
                    <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 w-7 h-7 bg-white border border-[#e2e8f0] rounded-full flex items-center justify-center shadow-sm cursor-pointer no-drag hover:bg-gray-50">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#18181b" strokeWidth="1.5"><path d="M21 12a9 9 0 11-9-9c2.52 0 4.93 1 6.74 2.74L21 8M21 3v5h-5"/></svg>
                    </div>
                    {/* Resize Handle */}
                    <div 
                      onPointerDown={handlePointerDownResize}
                      className="absolute -bottom-1.5 -right-1.5 w-3.5 h-3.5 border-r-[2.5px] border-b-[2.5px] border-[#5c5cff] cursor-nwse-resize no-drag" 
                    />
                    
                    {sigType === 'image' && imageContent ? (
                       <img src={imageContent} alt="Sig" className="max-w-[90%] max-h-[90%] object-contain pointer-events-none" />
                    ) : sigType === 'text' && textContent ? (
                       <span style={{ fontFamily: fonts.find(f => f.id === selectedFont)?.family, fontSize: `${Math.max(4, Math.min(size.height * 0.7, (size.width * 1.5) / (textContent.length || 1)))}px` }} className="text-[#18181b] whitespace-nowrap text-center leading-none pointer-events-none">
                         {textContent}
                       </span>
                    ) : (
                       <span className="text-gray-400 text-sm italic pointer-events-none">Preview</span>
                    )}
                 </div>
               </div>
            ) : (
               <div className="w-full h-full flex items-center justify-center text-gray-400">Preview disabled</div>
            )}
          </div>

          {/* Right Controls Pane */}
          <div className="w-[400px] p-6 flex flex-col gap-6 bg-white shrink-0">
            
            {/* Toggle Preview */}
            <div className="flex items-center justify-between pb-4 border-b border-gray-100">
              <span className="text-gray-700 font-medium text-[15px]">Resume preview</span>
              <button 
                onClick={() => setShowPreview(!showPreview)} 
                className={`w-11 h-6 rounded-full transition-colors relative ${showPreview ? 'bg-emerald-400' : 'bg-gray-300'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${showPreview ? 'left-[22px]' : 'left-0.5'}`} />
              </button>
            </div>

            {/* Add Signature */}
            <div className="flex items-center justify-between">
              <span className="text-gray-700 font-medium text-[15px]">Add Signature:</span>
              <button onClick={handleUploadClick} className={`px-4 py-2 rounded font-medium text-[14px] transition-colors flex items-center gap-2 ${sigType === 'image' ? 'bg-[#6b5cd8] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                <span>+</span> Upload Image
              </button>
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
            </div>

            {/* Type Signature */}
            <div className="flex items-center justify-between">
              <span className="text-gray-700 font-medium text-[15px]">Type Signature:</span>
              <button onClick={() => setSigType('text')} className={`px-4 py-2 rounded font-medium text-[14px] transition-colors flex items-center gap-2 ${sigType === 'text' ? 'bg-[#6b5cd8] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                <span className="font-serif">T</span> Type
              </button>
            </div>

            {/* Type Input & Fonts Grid */}
            {sigType === 'text' && (
              <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-top-2">
                <input 
                  type="text" 
                  value={textContent} 
                  onChange={e => setTextContent(e.target.value)}
                  placeholder="Your signature"
                  className="w-full border border-gray-300 rounded px-3 py-2.5 text-[15px] outline-none focus:border-[#6b5cd8] transition-colors"
                />
                <div className="grid grid-cols-2 gap-3">
                  {fonts.map(f => (
                    <button 
                      key={f.id}
                      onClick={() => setSelectedFont(f.id)}
                      className={`h-16 flex items-center justify-center border rounded transition-all overflow-hidden ${selectedFont === f.id ? 'border-emerald-400 border-2 bg-emerald-50/20' : 'border-gray-200 hover:border-gray-300'}`}
                    >
                      <span style={{ fontFamily: f.family }} className="text-xl text-gray-800 break-words px-2 leading-tight">
                        {textContent || 'Signature'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Show on Page Dropdown */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <label className="block text-gray-500 text-[11px] font-bold tracking-wider mb-2 uppercase">Show on page:</label>
              <select 
                value={pageSelection}
                onChange={e => setPageSelection(e.target.value)}
                className="w-full border border-gray-300 rounded px-3 py-2 text-[14px] outline-none focus:border-gray-400 appearance-none bg-white"
                style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%236b7280\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\'%3E%3C/path%3E%3C/svg%3E")', backgroundPosition: 'right 0.75rem center', backgroundRepeat: 'no-repeat', backgroundSize: '1em' }}
              >
                <option value="All pages">All pages</option>
                {Array.from({ length: pageCount }).map((_, i) => (
                  <option key={i} value={`Page ${i + 1}`}>Page {i + 1}</option>
                ))}
              </select>
            </div>
            
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 border-t border-gray-200 bg-white flex justify-end gap-3 shrink-0">
          <button onClick={onClose} className="px-6 py-2 border border-gray-800 text-gray-800 rounded font-semibold text-[14px] hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} className="px-6 py-2 bg-[#2cb486] text-white rounded font-semibold text-[14px] hover:bg-[#259b73] transition-colors">
            Save Signature
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
