'use client';
import React from 'react';
import { nanoid } from 'nanoid';
import { SkillEntry, LanguageEntry, HobbyEntry, ContactField, CustomSection } from '../types';
import { EdDark, SideSecHead, AddBtn } from './Primitives';
import { S } from '../../template-3/components/sections/FindMeOnlineSection';

function SidebarIconPicker({ iconKey, onChange, isPreview }: { iconKey: string, onChange: (k: string) => void, isPreview: boolean }) {
  const [open, setOpen] = React.useState(false);
  const pRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const cl = (e: MouseEvent) => { if (pRef.current && !pRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', cl);
    return () => document.removeEventListener('mousedown', cl);
  }, [open]);

  return (
    <div className="w-[14px] h-[14px] shrink-0 text-white/80 flex items-center justify-center relative" ref={pRef}>
      <button className="w-full h-full outline-none flex items-center justify-center" onClick={() => !isPreview && setOpen(!open)}>
        {S[iconKey || 'globe'] || S.globe}
      </button>
      {open && !isPreview && (
        <div className="absolute z-[9999] bg-gray-800 border border-gray-700 shadow-2xl rounded-md p-2 grid grid-cols-4 gap-1 w-[160px] max-h-[160px] overflow-y-auto" style={{ top: '100%', left: 0, marginTop: 4 }}>
          {Object.keys(S).map(k => (
            <button key={k} className="p-1.5 hover:bg-gray-700 rounded text-gray-300" onClick={() => { onChange(k); setOpen(false); }}>
              {S[k]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Skill bar ────────────────────────────────────────────────────────────────
function SkillBar({ skill, onChange, onDelete, accentColor, isPreview }: {
  skill: SkillEntry; onChange: (p: Partial<SkillEntry>) => void;
  onDelete: () => void; accentColor: string; isPreview: boolean;
}) {
  return (
    <div className="mb-3 group/skill" data-page-breakable>
      <div className="flex items-center justify-between mb-1">
        <EdDark value={skill.label} onChange={v => onChange({ label: v })} placeholder="Skill" className="text-[11px] text-white font-medium flex-1" />
        {!isPreview && <button onClick={onDelete} className="opacity-0 group-hover/skill:opacity-100 text-white/40 hover:text-red-400 text-[10px] ml-1 transition-opacity shrink-0">×</button>}
      </div>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map(d => (
          <div key={d} onClick={() => !isPreview && onChange({ level: d })}
            className={`h-1.5 flex-1 rounded-full transition-colors ${!isPreview ? 'cursor-pointer hover:opacity-80' : ''}`}
            style={{ backgroundColor: d <= skill.level ? accentColor : 'rgba(255,255,255,0.2)' }} />
        ))}
      </div>
    </div>
  );
}

// ─── Language row ─────────────────────────────────────────────────────────────
function LangRow({ lang, onChange, onDelete, accentColor, isPreview }: {
  lang: LanguageEntry; onChange: (p: Partial<LanguageEntry>) => void;
  onDelete: () => void; accentColor: string; isPreview: boolean;
}) {
  return (
    <div className="flex items-center justify-between mb-2 group/lang" data-page-breakable>
      <EdDark value={lang.label} onChange={v => onChange({ label: v })} placeholder="Language" className="text-[11px] text-white flex-1" />
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map(d => (
          <div key={d} onClick={() => !isPreview && onChange({ level: d })}
            className={`w-2.5 h-2.5 rounded-full transition-all border ${!isPreview ? 'cursor-pointer' : ''}`}
            style={{ backgroundColor: d <= lang.level ? accentColor : 'transparent', borderColor: d <= lang.level ? accentColor : 'rgba(255,255,255,0.4)' }} />
        ))}
        {!isPreview && <button onClick={onDelete} className="opacity-0 group-hover/lang:opacity-100 text-white/40 hover:text-red-400 text-[10px] ml-1 transition-opacity">×</button>}
      </div>
    </div>
  );
}

// ─── Contact section (with add/remove fields) ─────────────────────────────────
export function ContactSection({ fields, onChange, label, onLabelChange, isPreview }: {
  fields: ContactField[]; onChange: (f: ContactField[]) => void;
  label: string; onLabelChange: (v: string) => void; isPreview: boolean;
}) {
  const ICONS = ['✉', '☎', '⊙', 'in', '⊕', '@', '🔗', '📍'];
  return (
    <div className="mb-5 relative group">
      <SideSecHead label={label} onChange={onLabelChange} isPreview={isPreview} />
      {fields.map((f, i) => (
        <div key={f.id} className="relative flex items-start gap-2 mb-2 group/contact" data-page-breakable>
          <select value={f.icon} onChange={e => onChange(fields.map((x, j) => j === i ? { ...x, icon: e.target.value } : x))}
            disabled={isPreview}
            className="text-[12px] text-white/80 bg-transparent border-none outline-none w-5 shrink-0 mt-0.5 cursor-pointer appearance-none text-center">
            {ICONS.map(ic => <option key={ic} value={ic} className="bg-[#1E2A3A] text-white">{ic}</option>)}
          </select>
          <EdDark value={f.value} onChange={v => onChange(fields.map((x, j) => j === i ? { ...x, value: v } : x))}
            placeholder={f.label} className="text-[12px] text-white/90 break-all leading-normal flex-1" />
          {!isPreview && (
            <button onClick={() => onChange(fields.filter((_, j) => j !== i))}
              className="absolute -right-3 top-0 opacity-0 group-hover/contact:opacity-100 text-white/40 hover:text-red-400 text-[11px] transition-opacity">×</button>
          )}
        </div>
      ))}
      {!isPreview && (
        <button onClick={() => onChange([...fields, { id: nanoid(), icon: '⊕', label: 'New Field', value: '' }])}
          className="absolute left-0 -bottom-5 z-20 text-[10px] font-bold px-2.5 py-1 rounded-full border border-white/30 text-white/80 bg-[#343e51] opacity-0 group-hover:opacity-100 transition-opacity">
          + Add Field
        </button>
      )}
    </div>
  );
}

// ─── Skills sidebar section ───────────────────────────────────────────────────
export function SkillsSection({ skills, onChange, label, onLabelChange, accentColor, isPreview, onDelete }: {
  skills: SkillEntry[]; onChange: (s: SkillEntry[]) => void;
  label: string; onLabelChange: (v: string) => void; accentColor: string; isPreview: boolean; onDelete?: () => void;
}) {
  return (
    <div className="mb-5 relative group/sidebarSec group">
      {!isPreview && onDelete && (
        <button onClick={onDelete} className="absolute -top-1 -right-1 opacity-0 group-hover/sidebarSec:opacity-100 text-white/40 hover:text-red-400 z-10 transition-opacity">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      )}
      <SideSecHead label={label} onChange={onLabelChange} isPreview={isPreview} />
      {skills.map(s => (
        <SkillBar key={s.id} skill={s} accentColor={accentColor} isPreview={isPreview}
          onChange={p => onChange(skills.map(x => x.id === s.id ? { ...x, ...p } : x))}
          onDelete={() => onChange(skills.filter(x => x.id !== s.id))} />
      ))}
      {!isPreview && <AddBtn dark onClick={() => onChange([...skills, { id: nanoid(), label: 'New Skill', level: 3 }])} label="Add Skill" />}
    </div>
  );
}

// ─── Languages sidebar section ────────────────────────────────────────────────
export function LanguagesSection({ languages, onChange, label, onLabelChange, accentColor, isPreview, onDelete }: {
  languages: LanguageEntry[]; onChange: (l: LanguageEntry[]) => void;
  label: string; onLabelChange: (v: string) => void; accentColor: string; isPreview: boolean; onDelete?: () => void;
}) {
  return (
    <div className="mb-5 relative group/sidebarSec group">
      {!isPreview && onDelete && (
        <button onClick={onDelete} className="absolute -top-1 -right-1 opacity-0 group-hover/sidebarSec:opacity-100 text-white/40 hover:text-red-400 z-10 transition-opacity">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      )}
      <SideSecHead label={label} onChange={onLabelChange} isPreview={isPreview} />
      {languages.map(l => (
        <LangRow key={l.id} lang={l} accentColor={accentColor} isPreview={isPreview}
          onChange={p => onChange(languages.map(x => x.id === l.id ? { ...x, ...p } : x))}
          onDelete={() => onChange(languages.filter(x => x.id !== l.id))} />
      ))}
      {!isPreview && <AddBtn dark onClick={() => onChange([...languages, { id: nanoid(), label: 'Language', level: 3 }])} label="Add Language" />}
    </div>
  );
}

// ─── Hobbies sidebar section ──────────────────────────────────────────────────
export function HobbiesSection({ hobbies, onChange, label, onLabelChange, isPreview, onDelete }: {
  hobbies: HobbyEntry[]; onChange: (h: HobbyEntry[]) => void;
  label: string; onLabelChange: (v: string) => void; isPreview: boolean; onDelete?: () => void;
}) {
  return (
    <div className="mb-5 relative group/sidebarSec group">
      {!isPreview && onDelete && (
        <button onClick={onDelete} className="absolute -top-1 -right-1 opacity-0 group-hover/sidebarSec:opacity-100 text-white/40 hover:text-red-400 z-10 transition-opacity">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      )}
      <SideSecHead label={label} onChange={onLabelChange} isPreview={isPreview} />
      {hobbies.map(h => (
        <div key={h.id} className="flex items-center gap-1.5 mb-1.5 group/hobby" data-page-breakable>
          <span className="text-[8px] text-white/40 shrink-0">▸</span>
          <EdDark value={h.label} onChange={v => onChange(hobbies.map(x => x.id === h.id ? { ...x, label: v } : x))} placeholder="Hobby" className="text-[10px] text-white/80 flex-1" />
          {!isPreview && <button onClick={() => onChange(hobbies.filter(x => x.id !== h.id))} className="opacity-0 group-hover/hobby:opacity-100 text-white/30 hover:text-red-400 text-[10px] transition-opacity">×</button>}
        </div>
      ))}
      {!isPreview && <AddBtn dark onClick={() => onChange([...hobbies, { id: nanoid(), label: 'Hobby' }])} label="Add Hobby" />}
    </div>
  );
}

// ─── Custom sidebar section ───────────────────────────────────────────────────
export function SidebarCustomSection({ section, onChange, isPreview, onDelete }: {
  section: CustomSection; onChange: (s: CustomSection) => void;
  isPreview: boolean; onDelete?: () => void;
}) {
  return (
    <div className="mb-5 relative group/sidebarSec group">
      {!isPreview && onDelete && (
        <button onClick={onDelete} className="absolute -top-1 -right-1 opacity-0 group-hover/sidebarSec:opacity-100 text-white/40 hover:text-red-400 z-10 transition-opacity">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
        </button>
      )}
      <SideSecHead label={section.label} onChange={v => onChange({ ...section, label: v })} isPreview={isPreview} />

      {section.id.includes('signature') ? (
        <div className="flex justify-center mt-2">
          <div className="flex flex-col items-center">
            <div className="h-16 flex items-center justify-center relative">
              {section.entries[0]?.bullets?.[0] ? (
                <img src={section.entries[0].bullets[0]} alt="Signature" className="h-14 object-contain brightness-0 invert opacity-90" />
              ) : (
                <div style={{ fontFamily: section.entries[0]?.subtitle === 'font-pacifico' ? '"Pacifico", cursive' : section.entries[0]?.subtitle === 'font-caveat' ? '"Caveat", cursive' : section.entries[0]?.subtitle === 'font-satisfy' ? '"Satisfy", cursive' : '"Dancing Script", cursive' }} className="text-2xl text-white/90 break-words text-center">
                  <EdDark
                    value={section.entries[0]?.title || 'Your Signature'}
                    onChange={v => onChange({ ...section, entries: [{ ...section.entries[0], id: section.entries[0]?.id || '1', title: v }] })}
                    placeholder="Signature"
                    className="block"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      ) : section.id.includes('strengths') ? (
        <>
          {section.entries.map((en, i) => (
            <div key={en.id} className="flex items-center gap-1.5 mb-2 group/custom relative" data-page-breakable>
              <SidebarIconPicker iconKey={en.subtitle || ''} onChange={k => onChange({ ...section, entries: section.entries.map((x, j) => j === i ? { ...x, subtitle: k } : x) })} isPreview={isPreview} />
              <div className="flex-1 min-w-0">
                <EdDark value={en.title} onChange={v => onChange({ ...section, entries: section.entries.map((x, j) => j === i ? { ...x, title: v } : x) })} placeholder="Strength Name" className="text-[10px] text-white/90 font-bold leading-tight block" />
                <EdDark value={en.bullets[0] || ''} onChange={v => { const bl = [...en.bullets]; bl[0] = v; onChange({ ...section, entries: section.entries.map((x, j) => j === i ? { ...x, bullets: bl } : x) }); }} placeholder="Description" className="text-[9px] text-white/60 leading-[1.3] block mt-[1px]" />
              </div>
              {!isPreview && <button onClick={() => onChange({ ...section, entries: section.entries.filter((_, j) => j !== i) })} className="absolute -right-3 top-0 opacity-0 group-hover/custom:opacity-100 text-white/30 hover:text-red-400 text-[10px] transition-opacity">×</button>}
            </div>
          ))}
          {!isPreview && <AddBtn dark onClick={() => onChange({ ...section, entries: [...section.entries, { id: (Math.random() * 10000).toFixed(0), title: 'New Strength', bullets: ['Description'], subtitle: 'globe' }] })} label="Add Strength" />}
        </>
      ) : section.id.includes('books') ? (
        <>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {section.entries.map((en, i) => (
              <div key={en.id} className="flex flex-col gap-[3px] w-full relative group/custom mb-2" data-page-breakable>
                <label className="w-full aspect-[3/4] shrink-0 cursor-pointer block relative bg-[#a8a8a8] hover:bg-[#999999] transition-colors overflow-hidden border border-[#909090]" title="Click to upload cover image">
                  {en.bullets[0] ? (
                    <img src={en.bullets[0]} alt="cover" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center relative">
                      <div className="w-10 h-10 rounded-full border-[2px] border-white/80 relative">
                        <div className="absolute top-0 left-0 w-4 h-4 text-white/90 flex items-center justify-center font-bold text-[18px] bg-[#a8a8a8] -translate-x-1/2 -translate-y-1/2 leading-none pb-[2px]">+</div>
                      </div>
                      <div className="absolute top-[-1px] right-3 w-4 h-7" style={{ background: '#1c2e4a', clipPath: 'polygon(0 0, 100% 0, 100% 100%, 50% 70%, 0 100%)' }} />
                    </div>
                  )}
                  {!isPreview && (
                    <input type="file" accept="image/*" className="sr-only" onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = ev => {
                          const bl = [...en.bullets]; bl[0] = ev.target?.result as string;
                          onChange({ ...section, entries: section.entries.map((x, j) => j === i ? { ...x, bullets: bl } : x) });
                        };
                        reader.readAsDataURL(file);
                      }
                    }} />
                  )}
                  {!isPreview && <button onClick={(e) => { e.preventDefault(); onChange({ ...section, entries: section.entries.filter((_, j) => j !== i) }) }} className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-white flex items-center justify-center opacity-0 group-hover/custom:opacity-100 transition-opacity z-10 shadow-sm text-[12px]">×</button>}
                </label>
                <div className="flex flex-col min-w-0 mt-0.5">
                  <EdDark value={en.title} onChange={v => onChange({ ...section, entries: section.entries.map((x, j) => j === i ? { ...x, title: v } : x) })} placeholder="Title" className="text-[10px] font-bold text-white/90 block leading-tight" />
                  <EdDark value={en.subtitle || ''} onChange={v => onChange({ ...section, entries: section.entries.map((x, j) => j === i ? { ...x, subtitle: v } : x) })} placeholder="Author(s)" className="text-[9px] text-white/60 block leading-tight mt-[1px]" />
                </div>
              </div>
            ))}
          </div>
          {!isPreview && <AddBtn dark onClick={() => onChange({ ...section, entries: [...section.entries, { id: (Math.random() * 10000).toFixed(0), title: 'Title', subtitle: 'Author(s)', bullets: [] }] })} label="Add Book" />}
        </>
      ) : section.id.includes('awards') ? (
        <>
          {section.entries.map((en, i) => (
            <div key={en.id} className="flex items-center gap-1.5 mb-2 group/custom relative" data-page-breakable>
              <SidebarIconPicker iconKey={en.subtitle || ''} onChange={k => onChange({ ...section, entries: section.entries.map((x, j) => j === i ? { ...x, subtitle: k } : x) })} isPreview={isPreview} />
              <div className="flex-1 min-w-0">
                <EdDark value={en.title} onChange={v => onChange({ ...section, entries: section.entries.map((x, j) => j === i ? { ...x, title: v } : x) })} placeholder="Award Name" className="text-[10px] text-white/90 font-bold leading-tight block" />
              </div>
              {!isPreview && <button onClick={() => onChange({ ...section, entries: section.entries.filter((_, j) => j !== i) })} className="absolute -right-3 top-0 opacity-0 group-hover/custom:opacity-100 text-white/30 hover:text-red-400 text-[10px] transition-opacity">×</button>}
            </div>
          ))}
          {!isPreview && <AddBtn dark onClick={() => onChange({ ...section, entries: [...section.entries, { id: (Math.random() * 10000).toFixed(0), title: 'New Award', bullets: [] }] })} label="Add Award" />}
        </>
      ) : section.id.includes('myTime') ? (
        <>
          {section.entries.map((en, i) => (
            <div key={en.id} className="flex items-center gap-1.5 mb-2 group/custom relative" data-page-breakable>
              <div className="w-[14px] h-[14px] rounded-full bg-white text-gray-800 flex items-center justify-center text-[8px] font-bold shrink-0">
                {String.fromCharCode(65 + i)}
              </div>
              <div className="flex-1 min-w-0">
                <EdDark value={en.title} onChange={v => onChange({ ...section, entries: section.entries.map((x, j) => j === i ? { ...x, title: v } : x) })} placeholder="Activity / Initiative" className="text-[10px] text-white/90 font-bold leading-tight block" />
              </div>
              {!isPreview && <button onClick={() => onChange({ ...section, entries: section.entries.filter((_, j) => j !== i) })} className="absolute -right-3 top-0 opacity-0 group-hover/custom:opacity-100 text-white/30 hover:text-red-400 text-[10px] transition-opacity">×</button>}
            </div>
          ))}
          {!isPreview && <AddBtn dark onClick={() => onChange({ ...section, entries: [...section.entries, { id: (Math.random() * 10000).toFixed(0), title: 'Activity', bullets: [] }] })} label="Add Activity" />}
        </>
      ) : (
        <>
          {section.entries.map((en, i) => (
            <div key={en.id} className="relative flex items-start gap-1.5 mb-2 group/custom" data-page-breakable>
              <span className="text-[8px] text-white/40 mt-1 shrink-0">▸</span>
              <div className="flex-1">
                <EdDark value={en.title} onChange={v => onChange({ ...section, entries: section.entries.map((x, j) => j === i ? { ...x, title: v } : x) })} placeholder="Item" className="text-[10px] text-white/90 font-medium leading-tight block" />
                {en.subtitle !== undefined && (
                  <EdDark value={en.subtitle} onChange={v => onChange({ ...section, entries: section.entries.map((x, j) => j === i ? { ...x, subtitle: v } : x) })} placeholder="Detail" className="text-[9px] text-white/60 leading-tight block mt-0.5" />
                )}
              </div>
              {!isPreview && <button onClick={() => onChange({ ...section, entries: section.entries.filter((_, j) => j !== i) })} className="absolute -right-3 top-0 opacity-0 group-hover/custom:opacity-100 text-white/30 hover:text-red-400 text-[10px] transition-opacity">×</button>}
            </div>
          ))}
          {!isPreview && <AddBtn dark onClick={() => onChange({ ...section, entries: [...section.entries, { id: nanoid(), title: 'New Item', subtitle: 'Detail', bullets: [] }] })} label="Add Item" />}
        </>
      )}
    </div>
  );
}