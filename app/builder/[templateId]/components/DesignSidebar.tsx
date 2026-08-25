import React from 'react';
import { DesignSettings } from '../types';

interface DesignSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  settings: DesignSettings;
  onChange: (settings: Partial<DesignSettings>) => void;
}

const PRESET_COLORS = [
  '#2C8BFF', '#505963', '#2DC08D', '#D93912', '#2163D9',
  '#4169E1', '#E1650A', '#800080', '#0097A7', '#B8860B'
];

const FONTS = ['Inter', 'Roboto', 'Volkhov', 'Merriweather', 'Open Sans', 'Lora'];

const BACKGROUNDS = [
  'none',
  'hexagons',
  'waves',
  'diamonds',
  'stripes',
  'dots',
  'zigzag',
  'curves',
  'tech',
  'squares',
  'arrows',
  'gradient'
];

export default function DesignSidebar({ isOpen, onClose, settings, onChange }: DesignSidebarProps) {
  const [showCustomColor, setShowCustomColor] = React.useState(false);
  const signatureInputRef = React.useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) {
          onChange({ signatureUrl: ev.target.result as string });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleColorChange = (color: string) => {
    onChange({ themeColor: color });
  };

  const handleSliderChange = (key: keyof DesignSettings, value: number) => {
    onChange({ [key]: value });
  };

  return (
    <div className="w-[320px] shrink-0 bg-white border-r border-gray-200 flex flex-col h-full z-10 overflow-y-auto custom-scrollbar">
      
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h2 className="text-[15px] font-medium text-gray-800">Design & Font</h2>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-800 transition">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      <div className="px-6 py-6 space-y-8">
        
        {/* PAGE MARGINS */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-500 mb-3 uppercase tracking-wider">Page Margins: {settings.pageMargins}</label>
          <div className="flex items-center gap-2 text-gray-400">
            <span>&minus;</span>
            <input 
              type="range" 
              min="1" 
              max="5" 
              value={settings.pageMargins} 
              onChange={(e) => handleSliderChange('pageMargins', parseInt(e.target.value))}
              className="flex-1 accent-brand-green h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <span>+</span>
          </div>
          <div className="flex justify-between text-[11px] text-gray-500 mt-2">
            <span>narrow</span>
            <span>wide</span>
          </div>
        </div>

        {/* SECTION SPACING */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-500 mb-3 uppercase tracking-wider">Section Spacing: {settings.sectionSpacing}</label>
          <div className="flex items-center gap-2 text-gray-400">
            <span>&minus;</span>
            <input 
              type="range" 
              min="1" 
              max="5" 
              value={settings.sectionSpacing} 
              onChange={(e) => handleSliderChange('sectionSpacing', parseInt(e.target.value))}
              className="flex-1 accent-brand-green h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <span>+</span>
          </div>
          <div className="flex justify-between text-[11px] text-gray-500 mt-2">
            <span>compact</span>
            <span>more space</span>
          </div>
        </div>

      </div>

      <div className="h-px w-full bg-gray-100" />

      {/* COLORS */}
      <div className="px-6 py-6 space-y-4">
        <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Colors</label>
        <div className="grid grid-cols-5 gap-y-4 gap-x-2">
          {PRESET_COLORS.map(c => (
            <div key={c} className="flex justify-center">
              <button
                onClick={() => handleColorChange(c)}
                className={`w-8 h-8 rounded-full border-[3px] transition-all ${settings.themeColor === c ? 'border-brand-charcoal scale-110 shadow-md' : 'border-transparent hover:scale-105'}`}
                style={{ backgroundColor: c }}
                title={`Color ${c}`}
              />
            </div>
          ))}
        </div>
        
        {showCustomColor ? (
          <div className="mt-4 bg-[#F2F6FA] p-4 rounded-xl shadow-sm border border-gray-200">
             <div className="flex justify-between items-center mb-4">
               <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Custom Color Picker</span>
               <button onClick={() => setShowCustomColor(false)} className="text-gray-400 hover:text-gray-700 transition">
                 <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
               </button>
             </div>
             
             <div className="flex bg-gray-200 rounded p-1 mb-4">
                <button className="flex-1 bg-white text-brand-green font-medium rounded py-1.5 text-[11px] shadow-sm">Primary</button>
                <button className="flex-1 text-gray-500 font-medium py-1.5 text-[11px] cursor-not-allowed">Secondary</button>
             </div>
             
             <div className="relative h-28 w-full rounded-lg overflow-hidden shadow-inner border border-gray-300 group cursor-pointer mb-4" title="Click to open system color picker">
                <input type="color" value={settings.themeColor} onChange={(e) => handleColorChange(e.target.value)} className="absolute inset-0 w-[150%] h-[150%] -left-4 -top-4 cursor-pointer" />
                <div className="absolute inset-0 pointer-events-none bg-gradient-to-tr from-black/60 via-transparent to-transparent mix-blend-overlay" />
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-white/20 backdrop-blur-[1px]">
                  <span className="bg-white/90 text-gray-700 px-3 py-1 rounded text-[11px] font-semibold shadow-sm">Pick Color</span>
                </div>
             </div>
             <button onClick={() => setShowCustomColor(false)} className="w-full py-2 bg-white text-gray-400 text-[12px] font-bold rounded shadow-sm border border-gray-200 hover:text-gray-600 transition">Save Color</button>
          </div>
        ) : (
          <button onClick={() => setShowCustomColor(true)} className="mt-2 text-[13px] font-bold text-brand-green hover:opacity-80 transition block">
            Use custom color
          </button>
        )}
      </div>

      <div className="h-px w-full bg-gray-100" />

      {/* FONTS */}
      <div className="px-6 py-6 space-y-8">
        <div>
          <label className="block text-[11px] font-semibold text-gray-500 mb-3 uppercase tracking-wider">Font Style</label>
          <div className="relative">
            <select
              value={settings.fontFamily}
              onChange={(e) => onChange({ fontFamily: e.target.value })}
              className="w-full appearance-none bg-white border border-gray-200 rounded-lg py-2.5 px-4 pr-8 text-[16px] text-gray-800 font-serif shadow-sm focus:outline-none focus:ring-1 focus:ring-brand-green"
              style={{ fontFamily: settings.fontFamily }}
            >
              {FONTS.map(f => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
              <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-500 mb-3 uppercase tracking-wider">Font Size: {['Small', 'Medium', 'Large'][settings.fontSize - 1]}</label>
          <div className="flex items-center gap-2 text-gray-400">
            <span className="text-[10px]">&minus; A</span>
            <input 
              type="range" 
              min="1" 
              max="3" 
              value={settings.fontSize} 
              onChange={(e) => handleSliderChange('fontSize', parseInt(e.target.value))}
              className="flex-1 accent-brand-green h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <span className="text-[14px]">+ A</span>
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-500 mb-3 uppercase tracking-wider">Line Height: {settings.lineHeight}</label>
          <div className="flex items-center gap-2 text-gray-400">
            <span>&minus;</span>
            <input 
              type="range" 
              min="1" 
              max="3" 
              value={settings.lineHeight} 
              onChange={(e) => handleSliderChange('lineHeight', parseInt(e.target.value))}
              className="flex-1 accent-brand-green h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
            />
            <span>+</span>
          </div>
          <div className="flex justify-between text-[11px] text-gray-500 mt-2">
            <span>condensed</span>
            <span>spacious</span>
          </div>
        </div>

      </div>

      <div className="h-px w-full bg-gray-100" />

      {/* BACKGROUNDS */}
      <div className="px-6 py-6 space-y-4">
        <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Backgrounds</label>
        <div className="grid grid-cols-4 gap-3">
          {BACKGROUNDS.map(bg => (
            <button
              key={bg}
              onClick={() => onChange({ backgroundPattern: bg })}
              className={`aspect-square rounded-lg border-2 transition-all overflow-hidden relative ${settings.backgroundPattern === bg ? 'border-brand-green shadow-sm' : 'border-gray-200 hover:border-gray-300'}`}
              title={bg}
            >
              {bg === 'none' ? (
                <div className="w-full h-full bg-white" />
              ) : (
                <img src={`/patterns/${bg}.svg`} alt={bg} className="w-full h-full object-cover opacity-60" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              )}
              {settings.backgroundPattern === bg && bg !== 'none' && (
                <div className="absolute top-1 right-1 text-gray-600">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="h-px w-full bg-gray-100" />

      {/* SIGNATURE */}
      <div className="px-6 py-6 space-y-3 pb-8 relative">
        <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Signature</label>
        
        {settings.signatureUrl ? (
          <div className="relative w-full h-24 border border-gray-200 rounded-lg bg-white flex items-center justify-center overflow-hidden group">
            <img src={settings.signatureUrl} alt="Signature" className="max-w-full max-h-full object-contain mix-blend-multiply" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
              <button onClick={() => signatureInputRef.current?.click()} className="text-white text-[11px] font-medium bg-gray-800/80 px-3 py-1.5 rounded hover:bg-gray-800">Change</button>
              <button onClick={() => onChange({ signatureUrl: null })} className="text-white text-[11px] font-medium bg-red-500/80 px-3 py-1.5 rounded hover:bg-red-500">Remove</button>
            </div>
          </div>
        ) : (
          <button onClick={() => signatureInputRef.current?.click()} className="w-full py-3 border border-gray-200 rounded-lg bg-[#F0F4F8] hover:bg-[#E2EAF2] text-[#42648B] transition flex flex-col items-center justify-center gap-1 shadow-sm">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
            <span className="text-[13px] font-medium text-gray-700">Add New</span>
          </button>
        )}
        <input ref={signatureInputRef} type="file" accept="image/*" className="hidden" onChange={handleSignatureUpload} />
      </div>

      <div className="h-px w-full bg-gray-100" />

      {/* BRANDING */}
      <div className="px-6 py-4 flex items-center justify-between pb-8">
        <div className="flex items-center gap-2">
          <span className="text-brand-orange text-lg">👑</span>
          <span className="text-[14px] font-medium text-gray-800">Branding</span>
        </div>
        <button 
          onClick={() => onChange({ showBranding: !settings.showBranding })}
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${settings.showBranding ? 'bg-brand-green' : 'bg-gray-300'}`}
        >
          <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition ${settings.showBranding ? 'translate-x-4' : 'translate-x-1'}`} />
        </button>
      </div>

    </div>
  );
}
