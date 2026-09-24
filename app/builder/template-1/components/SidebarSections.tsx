'use client';
import React from 'react';
import { nanoid } from 'nanoid';
import { SkillEntry, LanguageEntry, HobbyEntry, ContactField, CustomSection } from '../types';
import { EdDark, SideSecHead, AddBtn } from './Primitives';

// ─── Skill bar ────────────────────────────────────────────────────────────────
function SkillBar({ skill, onChange, onDelete, accentColor, isPreview }: {
  skill: SkillEntry; onChange: (p: Partial<SkillEntry>) => void;
  onDelete: () => void; accentColor: string; isPreview: boolean;
}) {
  return (
    <div className="mb-3 group/skill">
      <div className="flex items-center justify-between mb-1">
        <EdDark value={skill.label} onChange={v => onChange({ label: v })} placeholder="Skill" className="text-[11px] text-white font-medium flex-1" />
        {!isPreview && <button onClick={onDelete} className="opacity-0 group-hover/skill:opacity-100 text-white/40 hover:text-red-400 text-[10px] ml-1 transition-opacity shrink-0">×</button>}
      </div>
      <div className="flex gap-1">
        {[1,2,3,4,5].map(d => (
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
    <div className="flex items-center justify-between mb-2 group/lang">
      <EdDark value={lang.label} onChange={v => onChange({ label: v })} placeholder="Language" className="text-[11px] text-white flex-1" />
      <div className="flex items-center gap-1">
        {[1,2,3,4,5].map(d => (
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
  const ICONS = ['✉','☎','⊙','in','⊕','@','🔗','📍'];
  return (
    <div className="mb-5">
      <SideSecHead label={label} onChange={onLabelChange} isPreview={isPreview} />
      {fields.map((f, i) => (
        <div key={f.id} className="flex items-start gap-2 mb-1.5 group/contact">
          <select value={f.icon} onChange={e => onChange(fields.map((x,j) => j===i ? {...x,icon:e.target.value} : x))}
            disabled={isPreview}
            className="text-[9px] text-white/60 bg-transparent border-none outline-none w-5 shrink-0 mt-0.5 cursor-pointer appearance-none">
            {ICONS.map(ic => <option key={ic} value={ic}>{ic}</option>)}
          </select>
          <EdDark value={f.value} onChange={v => onChange(fields.map((x,j) => j===i ? {...x,value:v} : x))}
            placeholder={f.label} className="text-[9px] text-white/80 break-all leading-relaxed flex-1" />
          {!isPreview && (
            <button onClick={() => onChange(fields.filter((_, j) => j !== i))}
              className="opacity-0 group-hover/contact:opacity-100 text-white/30 hover:text-red-400 text-[10px] shrink-0 mt-0.5 transition-opacity">×</button>
          )}
        </div>
      ))}
      {!isPreview && (
        <button onClick={() => onChange([...fields, { id: nanoid(), icon: '⊕', label: 'New Field', value: '' }])}
          className="text-[10px] font-bold px-2.5 py-1 rounded-full border border-white/30 text-white/70 hover:bg-white/10 transition-all mt-1 flex items-center gap-1">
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
    <div className="mb-5 relative group/sidebarSec">
      {!isPreview && onDelete && (
        <button onClick={onDelete} className="absolute -top-1 -right-1 opacity-0 group-hover/sidebarSec:opacity-100 text-white/40 hover:text-red-400 z-10 transition-opacity">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      )}
      <SideSecHead label={label} onChange={onLabelChange} isPreview={isPreview} />
      {skills.map(s => (
        <SkillBar key={s.id} skill={s} accentColor={accentColor} isPreview={isPreview}
          onChange={p => onChange(skills.map(x => x.id===s.id ? {...x,...p} : x))}
          onDelete={() => onChange(skills.filter(x => x.id!==s.id))} />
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
    <div className="mb-5 relative group/sidebarSec">
      {!isPreview && onDelete && (
        <button onClick={onDelete} className="absolute -top-1 -right-1 opacity-0 group-hover/sidebarSec:opacity-100 text-white/40 hover:text-red-400 z-10 transition-opacity">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      )}
      <SideSecHead label={label} onChange={onLabelChange} isPreview={isPreview} />
      {languages.map(l => (
        <LangRow key={l.id} lang={l} accentColor={accentColor} isPreview={isPreview}
          onChange={p => onChange(languages.map(x => x.id===l.id ? {...x,...p} : x))}
          onDelete={() => onChange(languages.filter(x => x.id!==l.id))} />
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
    <div className="mb-5 relative group/sidebarSec">
      {!isPreview && onDelete && (
        <button onClick={onDelete} className="absolute -top-1 -right-1 opacity-0 group-hover/sidebarSec:opacity-100 text-white/40 hover:text-red-400 z-10 transition-opacity">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      )}
      <SideSecHead label={label} onChange={onLabelChange} isPreview={isPreview} />
      {hobbies.map(h => (
        <div key={h.id} className="flex items-center gap-1.5 mb-1.5 group/hobby">
          <span className="text-[8px] text-white/40 shrink-0">▸</span>
          <EdDark value={h.label} onChange={v => onChange(hobbies.map(x => x.id===h.id ? {...x,label:v} : x))} placeholder="Hobby" className="text-[10px] text-white/80 flex-1" />
          {!isPreview && <button onClick={() => onChange(hobbies.filter(x => x.id!==h.id))} className="opacity-0 group-hover/hobby:opacity-100 text-white/30 hover:text-red-400 text-[10px] transition-opacity">×</button>}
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
    <div className="mb-5 relative group/sidebarSec">
      {!isPreview && onDelete && (
        <button onClick={onDelete} className="absolute -top-1 -right-1 opacity-0 group-hover/sidebarSec:opacity-100 text-white/40 hover:text-red-400 z-10 transition-opacity">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
      )}
      <SideSecHead label={section.label} onChange={v => onChange({ ...section, label: v })} isPreview={isPreview} />
      
      {section.id.includes('signature') ? (
        <div data-page-breakable className="text-center text-3xl py-2 text-white/80" style={{ fontFamily: '"Dancing Script", cursive' }}>
          <EdDark value={section.entries[0]?.title || 'Your Signature'} onChange={v => onChange({ ...section, entries: [{ id: '1', title: v, bullets: [] }] })} placeholder="Signature" className="block" />
        </div>
      ) : (
        <>
          {section.entries.map((en, i) => (
            <div key={en.id} className="flex items-start gap-1.5 mb-2 group/custom">
              <span className="text-[8px] text-white/40 mt-1 shrink-0">▸</span>
              <div className="flex-1">
                <EdDark value={en.title} onChange={v => onChange({ ...section, entries: section.entries.map((x, j) => j===i ? {...x, title:v} : x) })} placeholder="Item" className="text-[10px] text-white/90 font-medium leading-tight block" />
                {en.subtitle !== undefined && (
                  <EdDark value={en.subtitle} onChange={v => onChange({ ...section, entries: section.entries.map((x, j) => j===i ? {...x, subtitle:v} : x) })} placeholder="Detail" className="text-[9px] text-white/60 leading-tight block mt-0.5" />
                )}
              </div>
              {!isPreview && <button onClick={() => onChange({ ...section, entries: section.entries.filter((_, j) => j !== i) })} className="opacity-0 group-hover/custom:opacity-100 text-white/30 hover:text-red-400 text-[10px] transition-opacity mt-0.5 shrink-0">×</button>}
            </div>
          ))}
          {!isPreview && <AddBtn dark onClick={() => onChange({ ...section, entries: [...section.entries, { id: nanoid(), title: 'New Item', subtitle: 'Detail', bullets: [] }] })} label="Add Item" />}
        </>
      )}
    </div>
  );
}
