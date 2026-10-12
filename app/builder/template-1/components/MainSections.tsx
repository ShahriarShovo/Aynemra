'use client';
import React from 'react';
import { nanoid } from 'nanoid';
import { ExperienceEntry, EducationEntry, CustomSection, CustomSectionEntry } from '../types';
import { EdLight, SectionWrapper, SectionToolbar, EntryToolbar, DraggableEntry, MainSecHead, AddBtn, T1DatePeriodField } from './Primitives';
import { S } from '../../template-3/components/sections/FindMeOnlineSection';

function IconPickerButton({ iconKey, onChange, isPreview, size = 14, iconColor = 'text-gray-800', popupClasses = 'bg-white border-gray-200' }: { iconKey: string, onChange: (k: string) => void, isPreview: boolean, size?: number, iconColor?: string, popupClasses?: string }) {
  const [open, setOpen] = React.useState(false);
  const pRef = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const cl = (e: MouseEvent) => { if (pRef.current && !pRef.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', cl);
    return () => document.removeEventListener('mousedown', cl);
  }, [open]);

  return (
    <div className={`shrink-0 ${iconColor} flex items-center justify-center relative`} style={{ width: size, height: size }} ref={pRef}>
      <button className="w-full h-full outline-none flex items-center justify-center" onClick={() => !isPreview && setOpen(!open)}>
        {S[iconKey || 'globe'] || S.globe}
      </button>
      {open && !isPreview && (
        <div className={`absolute z-[9999] border shadow-xl rounded-md p-2 grid grid-cols-4 gap-1 w-[160px] max-h-[160px] overflow-y-auto ${popupClasses}`} style={{ top: '100%', left: 0, marginTop: 4 }}>
          {Object.keys(S).map(k => (
            <button key={k} className="p-1.5 hover:bg-black/10 rounded" style={{ color: 'inherit' }} onClick={() => { onChange(k); setOpen(false); }}>
              {S[k]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function T1Slider({ pct, onChange, disabled, accentColor }: { pct: number; onChange: (v: number) => void; disabled?: boolean; accentColor: string; }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = React.useState(false);

  const updateFromClientX = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const newPct = Math.max(0, Math.min(100, Math.round(((clientX - rect.left) / rect.width) * 100)));
    onChange(newPct);
  };

  const handleDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault(); e.stopPropagation();
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch {}
    setDragging(true); updateFromClientX(e.clientX);
  };
  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return; e.preventDefault(); e.stopPropagation(); updateFromClientX(e.clientX);
  };
  const handleUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return; e.stopPropagation(); setDragging(false);
    try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch {}
  };

  return (
    <div ref={ref} onPointerDown={handleDown} onPointerMove={handleMove} onPointerUp={handleUp} onPointerCancel={handleUp} onDragStart={e => { e.preventDefault(); e.stopPropagation(); }} draggable={false}
      className="relative flex items-center h-4 select-none" style={{ touchAction: 'none', cursor: disabled ? 'default' : 'pointer' }}>
      <div className="absolute inset-x-0 h-[2px] bg-gray-200 rounded-sm">
        <div className="h-[2px] rounded-sm pointer-events-none" style={{ width: `${pct}%`, backgroundColor: accentColor }} />
      </div>
      <div className="absolute w-2.5 h-2.5 rounded-full shadow-sm pointer-events-none" style={{ left: `calc(${pct}% - 5px)`, backgroundColor: accentColor }} />
    </div>
  );
}

function reorder<T>(arr: T[], from: number, to: number): T[] {
  const n = [...arr]; const [item] = n.splice(from, 1); n.splice(to, 0, item); return n;
}
function moveArr<T>(arr: T[], from: number, dir: -1 | 1): T[] {
  const to = from + dir;
  if (to < 0 || to >= arr.length) return arr;
  const n = [...arr]; [n[from], n[to]] = [n[to], n[from]]; return n;
}

// ─── Entry wrapper (same active border style as ATS) ─────────────────────────
function EntryBlock({ id, index, arrKey, isActive, isPreview, onActivate, onMoveUp, onMoveDown, onDelete,
  isFirst, isLast, onAddEntry, onReorder, children }: {
  id: string; index: number; arrKey: string;
  isActive: boolean; isPreview: boolean;
  onActivate: () => void; onMoveUp: () => void; onMoveDown: () => void;
  onDelete: () => void; isFirst: boolean; isLast: boolean;
  onAddEntry: () => void;
  onReorder: (f: number, t: number) => void;
  children: React.ReactNode;
}) {
  return (
    <DraggableEntry index={index} arrKey={arrKey} onReorder={onReorder} isActive={isActive} isPreview={isPreview}>
      <div
        onClick={e => { e.stopPropagation(); onActivate(); }}
        data-entry-id={id}
        className={`entry-block relative mb-3 ${isActive ? 'z-30' : ''} ${!isPreview ? 'group cursor-move' : ''}`}
      >
        {!isPreview && (
          <div className={`absolute -inset-1.5 rounded border pointer-events-none transition-all z-0 ${isActive ? 'border-brand-green/60 bg-green-50/30' : 'border-transparent group-hover:border-gray-200 group-hover:bg-gray-50/40'}`} />
        )}
        {isActive && !isPreview && (
          <EntryToolbar
            onAddEntry={onAddEntry}
            onMoveUp={onMoveUp} onMoveDown={onMoveDown}
            onDelete={onDelete}
            isFirst={isFirst} isLast={isLast}
          />
        )}
        <div className={`entry-content relative ${isActive ? 'z-30' : 'z-10'}`} data-page-breakable>
          {children}
        </div>
      </div>
    </DraggableEntry>
  );
}

// ─── Experience Section ───────────────────────────────────────────────────────
export function ExperienceSection({ entries, onChange, onDelete, onMoveSection, isFirst, isLast,
  accentColor, isPreview, activeSection, onActivateSection, activeEntry, onActivateEntry, label, onLabelChange }: {
  entries: ExperienceEntry[]; onChange: (e: ExperienceEntry[]) => void;
  onDelete: () => void; onMoveSection: (d: -1 | 1) => void;
  isFirst: boolean; isLast: boolean; accentColor: string; isPreview: boolean;
  activeSection: boolean; onActivateSection: () => void;
  activeEntry: string | null; onActivateEntry: (id: string | null) => void;
  label: string; onLabelChange: (v: string) => void;
}) {
  const addNew = () => onChange([...entries, { id: nanoid(), company: 'Company Name', title: 'Job Title', datePeriod: 'Month Year – Present', bullets: ['Describe your achievement here.'] }]);
  const up = (i: number, p: Partial<ExperienceEntry>) => onChange(entries.map((e, j) => j === i ? { ...e, ...p } : e));

  return (
    <SectionWrapper id="experience" isActive={activeSection} isPreview={isPreview} onClick={onActivateSection}>
      {activeSection && !isPreview && (
        <SectionToolbar onAddEntry={addNew} onMoveUp={() => onMoveSection(-1)} onMoveDown={() => onMoveSection(1)}
          onDelete={onDelete} isFirst={isFirst} isLast={isLast} canDelete />
      )}
      <MainSecHead label={label} onChange={onLabelChange} accentColor={accentColor} isPreview={isPreview} />
      {entries.map((exp, i) => (
        <EntryBlock key={exp.id} id={exp.id} index={i} arrKey="experience"
          isActive={activeEntry === exp.id} isPreview={isPreview}
          isFirst={i === 0} isLast={i === entries.length - 1}
          onActivate={() => { onActivateSection(); onActivateEntry(exp.id); }}
          onMoveUp={() => onChange(moveArr(entries, i, -1))} onMoveDown={() => onChange(moveArr(entries, i, 1))}
          onDelete={() => { onChange(entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
          onAddEntry={addNew} onReorder={(f, t) => onChange(reorder(entries, f, t))}>
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <EdLight value={exp.title} onChange={v => up(i, { title: v })} placeholder="Job Title" className="text-[11px] font-bold text-gray-800 flex-1 min-w-0" />
              <T1DatePeriodField value={exp.datePeriod} onChange={v => up(i, { datePeriod: v })} accentColor={accentColor} isPreview={isPreview} />
            </div>
            <EdLight value={exp.company} onChange={v => up(i, { company: v })} placeholder="Company Name" className="text-[10px] font-semibold mb-1" style={{ color: accentColor }} />
          </div>
          {exp.bullets.map((b, bi) => (
            <div key={bi} className="flex gap-1.5 items-start mt-0.5">
              <span className="text-[10px] mt-0.5 shrink-0" style={{ color: accentColor }}>•</span>
              <EdLight value={b} onChange={v => { const bl = [...exp.bullets]; bl[bi] = v; up(i, { bullets: bl }); }}
                multiline placeholder="Describe your achievement..." className="text-[10px] text-gray-600 flex-1 leading-relaxed" />
              {activeEntry === exp.id && !isPreview && (
                <button onClick={e => { e.stopPropagation(); up(i, { bullets: exp.bullets.filter((_, k) => k !== bi) }); }}
                  className="text-gray-300 hover:text-red-400 text-[10px] shrink-0 transition-colors">×</button>
              )}
            </div>
          ))}
          {activeEntry === exp.id && !isPreview && (
            <button onClick={e => { e.stopPropagation(); up(i, { bullets: [...exp.bullets, 'New accomplishment'] }); }}
              className="text-[9px] text-gray-400 hover:text-gray-600 mt-1 ml-3 transition-colors">+ bullet</button>
          )}
        </EntryBlock>
      ))}
      {!isPreview && <AddBtn onClick={addNew} label="Add Experience" />}
    </SectionWrapper>
  );
}

// ─── Education Section ────────────────────────────────────────────────────────
export function EducationSection({ entries, onChange, onDelete, onMoveSection, isFirst, isLast,
  accentColor, isPreview, activeSection, onActivateSection, activeEntry, onActivateEntry, label, onLabelChange }: {
  entries: EducationEntry[]; onChange: (e: EducationEntry[]) => void;
  onDelete: () => void; onMoveSection: (d: -1 | 1) => void;
  isFirst: boolean; isLast: boolean; accentColor: string; isPreview: boolean;
  activeSection: boolean; onActivateSection: () => void;
  activeEntry: string | null; onActivateEntry: (id: string | null) => void;
  label: string; onLabelChange: (v: string) => void;
}) {
  const addNew = () => onChange([...entries, { id: nanoid(), school: 'Institution Name', degree: 'Degree & Field', datePeriod: 'Year – Year', bullets: [] }]);
  const up = (i: number, p: Partial<EducationEntry>) => onChange(entries.map((e, j) => j === i ? { ...e, ...p } : e));

  return (
    <SectionWrapper id="education" isActive={activeSection} isPreview={isPreview} onClick={onActivateSection}>
      {activeSection && !isPreview && (
        <SectionToolbar onAddEntry={addNew} onMoveUp={() => onMoveSection(-1)} onMoveDown={() => onMoveSection(1)}
          onDelete={onDelete} isFirst={isFirst} isLast={isLast} canDelete />
      )}
      <MainSecHead label={label} onChange={onLabelChange} accentColor={accentColor} isPreview={isPreview} />
      {entries.map((edu, i) => (
        <EntryBlock key={edu.id} id={edu.id} index={i} arrKey="education"
          isActive={activeEntry === edu.id} isPreview={isPreview}
          isFirst={i === 0} isLast={i === entries.length - 1}
          onActivate={() => { onActivateSection(); onActivateEntry(edu.id); }}
          onMoveUp={() => onChange(moveArr(entries, i, -1))} onMoveDown={() => onChange(moveArr(entries, i, 1))}
          onDelete={() => { onChange(entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
          onAddEntry={addNew} onReorder={(f, t) => onChange(reorder(entries, f, t))}>
          <div>
            <div className="flex items-baseline justify-between gap-2">
              <EdLight value={edu.degree} onChange={v => up(i, { degree: v })} placeholder="Degree / Field" className="text-[11px] font-bold text-gray-800 flex-1 min-w-0" />
              <T1DatePeriodField value={edu.datePeriod} onChange={v => up(i, { datePeriod: v })} accentColor={accentColor} isPreview={isPreview} />
            </div>
            <EdLight value={edu.school} onChange={v => up(i, { school: v })} placeholder="Institution" className="text-[10px] font-semibold mb-1" style={{ color: accentColor }} />
          </div>
          {edu.bullets.map((b, bi) => (
            <div key={bi} className="flex gap-1.5 items-start mt-0.5">
              <span className="text-[10px] mt-0.5 shrink-0" style={{ color: accentColor }}>•</span>
              <EdLight value={b} onChange={v => { const bl = [...edu.bullets]; bl[bi] = v; up(i, { bullets: bl }); }}
                multiline placeholder="Achievement" className="text-[10px] text-gray-600 flex-1 leading-relaxed" />
              {activeEntry === edu.id && !isPreview && (
                <button onClick={e => { e.stopPropagation(); up(i, { bullets: edu.bullets.filter((_, k) => k !== bi) }); }}
                  className="text-gray-300 hover:text-red-400 text-[10px] shrink-0 transition-colors">×</button>
              )}
            </div>
          ))}
          {activeEntry === edu.id && !isPreview && (
            <button onClick={e => { e.stopPropagation(); up(i, { bullets: [...edu.bullets, 'Achievement'] }); }}
              className="text-[9px] text-gray-400 hover:text-gray-600 mt-1 ml-3 transition-colors">+ bullet</button>
          )}
        </EntryBlock>
      ))}
      {!isPreview && <AddBtn onClick={addNew} label="Add Education" />}
    </SectionWrapper>
  );
}

// ─── Summary Section ──────────────────────────────────────────────────────────
export function SummarySection({ value, onChange, accentColor, isPreview, activeSection, onActivateSection,
  onMoveSection, onDelete, isFirst, isLast, label, onLabelChange }: {
  value: string; onChange: (v: string) => void; accentColor: string; isPreview: boolean;
  activeSection: boolean; onActivateSection: () => void;
  onMoveSection: (d: -1 | 1) => void; onDelete: () => void;
  isFirst: boolean; isLast: boolean; label: string; onLabelChange: (v: string) => void;
}) {
  return (
    <SectionWrapper id="summary" isActive={activeSection} isPreview={isPreview} onClick={onActivateSection}>
      {activeSection && !isPreview && (
        <SectionToolbar onMoveUp={() => onMoveSection(-1)} onMoveDown={() => onMoveSection(1)}
          onDelete={onDelete} isFirst={isFirst} isLast={isLast} canDelete={false} />
      )}
      <MainSecHead label={label} onChange={onLabelChange} accentColor={accentColor} isPreview={isPreview} />
      <div data-page-breakable className="mt-1">
        <EdLight value={value} onChange={onChange} multiline placeholder="Write a compelling professional summary..."
          className="text-[10px] text-gray-600 leading-relaxed w-full min-h-[40px]" />
      </div>
    </SectionWrapper>
  );
}

// ─── Custom Section ───────────────────────────────────────────────────────────
export function CustomSectionBlock({ section, onChange, onDelete, onMoveSection, isFirst, isLast,
  accentColor, isPreview, activeSection, onActivateSection, activeEntry, onActivateEntry }: {
  section: CustomSection; onChange: (s: CustomSection) => void;
  onDelete: () => void; onMoveSection: (d: -1 | 1) => void;
  isFirst: boolean; isLast: boolean; accentColor: string; isPreview: boolean;
  activeSection: boolean; onActivateSection: () => void;
  activeEntry: string | null; onActivateEntry: (id: string | null) => void;
}) {
  const upEntries = (entries: CustomSectionEntry[]) => onChange({ ...section, entries });
  const addNew = () => upEntries([...section.entries, { id: nanoid(), title: 'Title', subtitle: 'Subtitle', datePeriod: 'Date', bullets: ['Detail here.'] }]);

  return (
    <SectionWrapper id={section.id} isActive={activeSection} isPreview={isPreview} onClick={onActivateSection}>
      {activeSection && !isPreview && (
        <SectionToolbar onAddEntry={addNew} onMoveUp={() => onMoveSection(-1)} onMoveDown={() => onMoveSection(1)}
          onDelete={onDelete} isFirst={isFirst} isLast={isLast} canDelete />
      )}
      <MainSecHead label={section.label} onChange={v => onChange({ ...section, label: v })} accentColor={accentColor} isPreview={isPreview} />
      
      {section.id.includes('signature') ? (
        <div className="flex justify-end mt-2">
          <div className="flex flex-col items-center">
            <div className="h-16 flex items-end justify-center min-w-[160px] relative">
              {section.entries[0]?.bullets?.[0] ? (
                <img src={section.entries[0].bullets[0]} alt="Signature" className="h-14 object-contain mix-blend-multiply" />
              ) : (
                <div style={{ fontFamily: section.entries[0]?.subtitle === 'font-pacifico' ? '"Pacifico", cursive' : section.entries[0]?.subtitle === 'font-caveat' ? '"Caveat", cursive' : section.entries[0]?.subtitle === 'font-satisfy' ? '"Satisfy", cursive' : '"Dancing Script", cursive' }} className="text-2xl text-gray-800 break-words max-w-[200px] text-center">
                  <EdLight 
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
      ) : section.id.includes('myTime') ? (
        <>
          <div className="flex items-center mt-2">
            {(() => {
               const count = Math.max(1, section.entries.length);
               const R = 35;
               const C = 2 * Math.PI * R;
               const len = C / count;
               const gap = 3;
               const cx = 80, cy = 80;
               const mid = Math.ceil(section.entries.length / 2);
               const leftItems = section.entries.slice(0, mid);
               const rightItems = section.entries.slice(mid);
               
               return (
                 <>
                   <svg width={160} height={160} viewBox="0 0 160 160" className="shrink-0 overflow-visible">
                     {section.entries.map((it, i) => {
                       const angleRad = (i + 0.5) * ((2 * Math.PI) / count) - Math.PI / 2;
                       const labelRadius = 65;
                       const lx = cx + labelRadius * Math.cos(angleRad);
                       const ly = cy + labelRadius * Math.sin(angleRad);
                       const lineX1 = cx + 45 * Math.cos(angleRad);
                       const lineY1 = cy + 45 * Math.sin(angleRad);
                       return (
                         <g key={it.id}>
                           <circle cx={cx} cy={cy} r={R} fill="none" stroke="#6b7280" strokeWidth={20} strokeDasharray={`${Math.max(0, len - gap)} ${C}`} strokeDashoffset={-(i * len)} transform={`rotate(-90 ${cx} ${cy})`} />
                           <line x1={lineX1} y1={lineY1} x2={lx} y2={ly} stroke="#000" strokeWidth={1.5} />
                           <circle cx={lx} cy={ly} r={9} fill="#000" />
                           <text x={lx} y={ly} fill="#fff" fontSize="10" fontWeight="bold" textAnchor="middle" dy="3.5">{String.fromCharCode(65 + i)}</text>
                         </g>
                       );
                     })}
                     <circle cx={cx} cy={cy} r={22} fill="#fff" />
                   </svg>
                   <div className="flex-1 min-w-0 grid gap-x-6 gap-y-1 ml-6" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)' }}>
                     <div className="flex flex-col gap-1 min-w-0">
                       {leftItems.map((en, idx) => {
                          const i = idx;
                          return (
                            <EntryBlock key={en.id} id={en.id} index={i} arrKey={section.id} isActive={activeEntry===en.id} isPreview={isPreview} isFirst={i===0} isLast={i===section.entries.length-1} onActivate={()=>onActivateEntry(en.id)} onMoveUp={()=>upEntries(moveArr(section.entries, i, -1))} onMoveDown={()=>upEntries(moveArr(section.entries, i, 1))} onDelete={()=>{upEntries(section.entries.filter((_, j)=>j!==i)); onActivateEntry(null);}} onAddEntry={addNew} onReorder={(f, t)=>upEntries(reorder(section.entries, f, t))}>
                              <div className="flex items-start gap-2 py-0.5 min-w-0 w-full">
                                <div className="w-[18px] h-[18px] rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-[1px]">
                                  {String.fromCharCode(65 + i)}
                                </div>
                                <EdLight value={en.title} onChange={v => upEntries(section.entries.map((x, j) => j===i ? {...x, title:v} : x))} placeholder="Activity / Initiative" className="text-[11px] text-gray-700 leading-tight flex-1 min-w-0 block" />
                              </div>
                            </EntryBlock>
                          );
                       })}
                     </div>
                     <div className="flex flex-col gap-1 min-w-0">
                       {rightItems.map((en, idx) => {
                          const i = mid + idx;
                          return (
                            <EntryBlock key={en.id} id={en.id} index={i} arrKey={section.id} isActive={activeEntry===en.id} isPreview={isPreview} isFirst={i===0} isLast={i===section.entries.length-1} onActivate={()=>onActivateEntry(en.id)} onMoveUp={()=>upEntries(moveArr(section.entries, i, -1))} onMoveDown={()=>upEntries(moveArr(section.entries, i, 1))} onDelete={()=>{upEntries(section.entries.filter((_, j)=>j!==i)); onActivateEntry(null);}} onAddEntry={addNew} onReorder={(f, t)=>upEntries(reorder(section.entries, f, t))}>
                              <div className="flex items-start gap-2 py-0.5 min-w-0 w-full">
                                <div className="w-[18px] h-[18px] rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-[1px]">
                                  {String.fromCharCode(65 + i)}
                                </div>
                                <EdLight value={en.title} onChange={v => upEntries(section.entries.map((x, j) => j===i ? {...x, title:v} : x))} placeholder="Activity / Initiative" className="text-[11px] text-gray-700 leading-tight flex-1 min-w-0 block" />
                              </div>
                            </EntryBlock>
                          );
                       })}
                     </div>
                   </div>
                 </>
               );
            })()}
          </div>
          {!isPreview && <AddBtn onClick={addNew} label="Add Activity" />}
        </>
      ) : section.id.includes('strengths') ? (
        <>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {section.entries.map((en, i) => (
              <EntryBlock key={en.id} id={en.id} index={i} arrKey={section.id}
                isActive={activeEntry === en.id} isPreview={isPreview}
                isFirst={i === 0} isLast={i === section.entries.length - 1}
                onActivate={() => onActivateEntry(en.id)}
                onMoveUp={() => upEntries(moveArr(section.entries, i, -1))} onMoveDown={() => upEntries(moveArr(section.entries, i, 1))}
                onDelete={() => { upEntries(section.entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
                onAddEntry={addNew} onReorder={(f, t) => upEntries(reorder(section.entries, f, t))}>
                <div className="flex gap-[5px] items-center px-2 py-[6px] border border-gray-200 rounded-[3px] bg-white relative h-full">
                  <IconPickerButton iconKey={en.subtitle || ''} onChange={k => upEntries(section.entries.map((x, j) => j === i ? { ...x, subtitle: k } : x))} isPreview={isPreview} size={14} />
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <EdLight value={en.title} onChange={v => upEntries(section.entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Strength Name" className="text-[10px] font-bold text-gray-800 block" />
                    <EdLight value={en.bullets[0] || ''} onChange={v => { const bl = [...en.bullets]; bl[0] = v; upEntries(section.entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }} multiline placeholder="Description" className="text-[8px] text-gray-500 leading-[1.3] mt-[1px] block" />
                  </div>
                </div>
              </EntryBlock>
            ))}
          </div>
          {!isPreview && <AddBtn onClick={addNew} label="Add Strength" />}
        </>
      ) : section.id.includes('books') ? (
        <>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {section.entries.map((en, i) => (
              <EntryBlock key={en.id} id={en.id} index={i} arrKey={section.id}
                isActive={activeEntry === en.id} isPreview={isPreview}
                isFirst={i === 0} isLast={i === section.entries.length - 1}
                onActivate={() => onActivateEntry(en.id)}
                onMoveUp={() => upEntries(moveArr(section.entries, i, -1))} onMoveDown={() => upEntries(moveArr(section.entries, i, 1))}
                onDelete={() => { upEntries(section.entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
                onAddEntry={addNew} onReorder={(f, t) => upEntries(reorder(section.entries, f, t))}>
                <div className="flex flex-col gap-[3px] w-full relative">
                  <label className="w-full aspect-[3/4] shrink-0 cursor-pointer block relative bg-[#a8a8a8] hover:bg-[#999999] transition-colors overflow-hidden border border-[#909090]" title="Click to upload cover image">
                    {en.bullets[0] ? (
                      <img src={en.bullets[0]} alt="cover" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center relative">
                         {/* Circle with plus on top-left edge */}
                         <div className="w-10 h-10 rounded-full border-[2px] border-white/80 relative">
                           <div className="absolute top-0 left-0 w-4 h-4 text-white/90 flex items-center justify-center font-bold text-[18px] bg-[#a8a8a8] -translate-x-1/2 -translate-y-1/2 leading-none pb-[2px]">+</div>
                         </div>
                         {/* Bookmark ribbon */}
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
                            upEntries(section.entries.map((x, j) => j===i ? {...x, bullets: bl} : x));
                          };
                          reader.readAsDataURL(file);
                        }
                      }} />
                    )}
                  </label>
                  <div className="flex flex-col min-w-0 mt-0.5">
                    <EdLight value={en.title} onChange={v => upEntries(section.entries.map((x, j) => j===i ? {...x, title:v} : x))} placeholder="Title" className="text-[10px] font-bold text-gray-500 block leading-tight" />
                    <EdLight value={en.subtitle || ''} onChange={v => upEntries(section.entries.map((x, j) => j===i ? {...x, subtitle:v} : x))} placeholder="Author(s)" className="text-[9px] text-gray-400 block leading-tight mt-[1px]" />
                  </div>
                </div>
              </EntryBlock>
            ))}
          </div>
          {!isPreview && <AddBtn onClick={addNew} label="Add Book" />}
        </>
      ) : section.id.includes('awards') ? (
        <>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {section.entries.map((en, i) => (
              <EntryBlock key={en.id} id={en.id} index={i} arrKey={section.id}
                isActive={activeEntry === en.id} isPreview={isPreview}
                isFirst={i === 0} isLast={i === section.entries.length - 1}
                onActivate={() => onActivateEntry(en.id)}
                onMoveUp={() => upEntries(moveArr(section.entries, i, -1))} onMoveDown={() => upEntries(moveArr(section.entries, i, 1))}
                onDelete={() => { upEntries(section.entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
                onAddEntry={addNew} onReorder={(f, t) => upEntries(reorder(section.entries, f, t))}>
                <div className="flex gap-[5px] items-center px-2 py-[6px] border border-gray-200 rounded-[3px] bg-white relative h-full">
                  <IconPickerButton iconKey={en.subtitle || ''} onChange={k => upEntries(section.entries.map((x, j) => j === i ? { ...x, subtitle: k } : x))} isPreview={isPreview} size={14} />
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <EdLight value={en.title} onChange={v => upEntries(section.entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Award Name" className="text-[10px] font-bold text-gray-800 block" />
                  </div>
                </div>
              </EntryBlock>
            ))}
          </div>
          {!isPreview && <AddBtn onClick={addNew} label="Add Award" />}
        </>
      ) : section.id.includes('industryExpertise') ? (
        <>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1 mt-2">
            {section.entries.map((en, i) => {
              const pctMatch = (en.bullets[0] || '').match(/\d+/);
              const pct = pctMatch ? Math.min(100, Math.max(0, parseInt(pctMatch[0]))) : 50;
              return (
                <EntryBlock key={en.id} id={en.id} index={i} arrKey={section.id}
                  isActive={activeEntry === en.id} isPreview={isPreview}
                  isFirst={i === 0} isLast={i === section.entries.length - 1}
                  onActivate={() => onActivateEntry(en.id)}
                  onMoveUp={() => upEntries(moveArr(section.entries, i, -1))} onMoveDown={() => upEntries(moveArr(section.entries, i, 1))}
                  onDelete={() => { upEntries(section.entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
                  onAddEntry={addNew} onReorder={(f, t) => upEntries(reorder(section.entries, f, t))}>
                  <div className="w-full pt-1 pb-1">
                    <EdLight value={en.title} onChange={v => upEntries(section.entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Skill" className="text-[11px] font-bold text-gray-800 block mb-1.5" />
                    {!isPreview ? (
                      <T1Slider pct={pct} onChange={v => { const bl = [...en.bullets]; bl[0] = v.toString(); upEntries(section.entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }} accentColor={accentColor} />
                    ) : (
                      <div className="relative h-[2px] bg-gray-200 rounded-sm">
                        <div className="h-[2px] rounded-sm pointer-events-none" style={{ width: `${pct}%`, backgroundColor: accentColor }} />
                        <div className="absolute top-[-3px] w-2 h-2 rounded-full pointer-events-none" style={{ left: `calc(${pct}% - 4px)`, backgroundColor: accentColor }} />
                      </div>
                    )}
                  </div>
                </EntryBlock>
              );
            })}
          </div>
          {!isPreview && <AddBtn onClick={addNew} label="Add Expertise" />}
        </>
      ) : section.id.includes('myTime') ? (
        <>
          <div className="flex items-center mt-2">
            <svg width={140} height={140} className="shrink-0 drop-shadow-md">
              <circle cx={70} cy={70} r={40} fill="transparent" stroke="#f3f4f6" strokeWidth="25" />
              {section.entries.map((en, i) => {
                const colors = ['#f59e0b', '#3b82f6', '#10b981', '#ec4899', '#8b5cf6', '#ef4444'];
                const count = Math.max(1, section.entries.length);
                const C = 2 * Math.PI * 40;
                const len = C / count;
                const gap = 3;
                const offset = (len * i) + (len * 0.75);
                return (
                  <circle key={en.id} cx={70} cy={70} r={40} fill="transparent" stroke={colors[i % colors.length]} strokeWidth="25" strokeDasharray={`${Math.max(0, len - gap)} ${C}`} strokeDashoffset={-offset} className="transition-all duration-300 hover:stroke-[28px]" style={{ transformOrigin: '70px 70px', transform: 'rotate(-90deg)' }} />
                );
              })}
            </svg>
            <div className="ml-6 flex-1 flex flex-col gap-2">
              {section.entries.map((en, i) => (
                <EntryBlock key={en.id} id={en.id} index={i} arrKey={section.id}
                  isActive={activeEntry === en.id} isPreview={isPreview}
                  isFirst={i === 0} isLast={i === section.entries.length - 1}
                  onActivate={() => onActivateEntry(en.id)}
                  onMoveUp={() => upEntries(moveArr(section.entries, i, -1))} onMoveDown={() => upEntries(moveArr(section.entries, i, 1))}
                  onDelete={() => { upEntries(section.entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
                  onAddEntry={addNew} onReorder={(f, t) => upEntries(reorder(section.entries, f, t))}>
                  <div className="flex items-start gap-2 py-0.5 min-w-0 w-full">
                    <div className="w-[18px] h-[18px] rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-[1px]">
                      {String.fromCharCode(65 + i)}
                    </div>
                    <EdLight value={en.title} onChange={v => upEntries(section.entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Activity / Initiative" className="text-[11px] font-semibold text-gray-700 leading-tight flex-1 min-w-0 block" />
                  </div>
                </EntryBlock>
              ))}
            </div>
          </div>
          {!isPreview && <AddBtn onClick={addNew} label="Add Activity" />}
        </>
      ) : section.id.includes('books') ? (
        <>
          <div className="grid grid-cols-2 gap-3 mt-2">
            {section.entries.map((en, i) => (
              <EntryBlock key={en.id} id={en.id} index={i} arrKey={section.id}
                isActive={activeEntry === en.id} isPreview={isPreview}
                isFirst={i === 0} isLast={i === section.entries.length - 1}
                onActivate={() => onActivateEntry(en.id)}
                onMoveUp={() => upEntries(moveArr(section.entries, i, -1))} onMoveDown={() => upEntries(moveArr(section.entries, i, 1))}
                onDelete={() => { upEntries(section.entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
                onAddEntry={addNew} onReorder={(f, t) => upEntries(reorder(section.entries, f, t))}>
                <div className={`flex gap-0 rounded-[3px] border overflow-hidden h-[80px] bg-white ${activeEntry === en.id && !isPreview ? 'border-brand-green/60' : 'border-gray-200'}`}>
                   <label className="w-[45%] shrink-0 bg-gray-50 flex flex-col items-center justify-center relative cursor-pointer group/bk">
                     {en.bullets[0] ? (
                       <img src={en.bullets[0]} alt="cover" className="w-full h-full object-cover" />
                     ) : (
                        <svg className="w-5 h-5 text-gray-300 group-hover/bk:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                     )}
                     {!isPreview && (
                       <input type="file" accept="image/*" className="sr-only" onChange={e => {
                         const file = e.target.files?.[0];
                         if (file) {
                           const reader = new FileReader();
                           reader.onload = ev => {
                             const bl = [...en.bullets]; bl[0] = ev.target?.result as string;
                             upEntries(section.entries.map((x, j) => j === i ? { ...x, bullets: bl } : x));
                           };
                           reader.readAsDataURL(file);
                         }
                       }} />
                     )}
                   </label>
                   <div className="flex-1 min-w-0 p-2 flex flex-col justify-center">
                     <EdLight value={en.title} onChange={v => upEntries(section.entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Book Title" className="text-[10px] font-bold text-gray-800 block" />
                     <EdLight value={en.subtitle || ''} onChange={v => upEntries(section.entries.map((x, j) => j === i ? { ...x, subtitle: v } : x))} placeholder="Author/Year" className="text-[9px] text-gray-500 mt-0.5 block" />
                   </div>
                </div>
              </EntryBlock>
            ))}
          </div>
          {!isPreview && <AddBtn onClick={addNew} label="Add Book" />}
        </>
      ) : section.id.includes('findMeOnline') ? (
        <>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {section.entries.map((en, i) => (
              <EntryBlock key={en.id} id={en.id} index={i} arrKey={section.id}
                isActive={activeEntry === en.id} isPreview={isPreview}
                isFirst={i === 0} isLast={i === section.entries.length - 1}
                onActivate={() => onActivateEntry(en.id)}
                onMoveUp={() => upEntries(moveArr(section.entries, i, -1))} onMoveDown={() => upEntries(moveArr(section.entries, i, 1))}
                onDelete={() => { upEntries(section.entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
                onAddEntry={addNew} onReorder={(f, t) => upEntries(reorder(section.entries, f, t))}>
                <div className="flex gap-[5px] items-center px-2 py-[6px] border border-gray-200 rounded-[3px] bg-white relative h-full">
                  <IconPickerButton iconKey={en.bullets[0] || ''} onChange={k => { const bl = [...en.bullets]; bl[0] = k; upEntries(section.entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }} isPreview={isPreview} size={18} />
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <EdLight value={en.title} onChange={v => upEntries(section.entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Network" className="text-[10px] font-bold text-gray-800 block" />
                    <EdLight value={en.subtitle || ''} onChange={v => upEntries(section.entries.map((x, j) => j === i ? { ...x, subtitle: v } : x))} placeholder="@username" className="text-[9px] text-gray-500 mt-[1px] block" />
                  </div>
                </div>
              </EntryBlock>
            ))}
          </div>
          {!isPreview && <AddBtn onClick={addNew} label="Add Link" />}
        </>
      ) : (
        <>
          {section.entries.map((en, i) => (
            <EntryBlock key={en.id} id={en.id} index={i} arrKey={section.id}
              isActive={activeEntry === en.id} isPreview={isPreview}
              isFirst={i === 0} isLast={i === section.entries.length - 1}
              onActivate={() => onActivateEntry(en.id)}
              onMoveUp={() => upEntries(moveArr(section.entries, i, -1))} onMoveDown={() => upEntries(moveArr(section.entries, i, 1))}
              onDelete={() => { upEntries(section.entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
              onAddEntry={addNew} onReorder={(f, t) => upEntries(reorder(section.entries, f, t))}>
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <EdLight value={en.title} onChange={v => upEntries(section.entries.map((x, j) => j === i ? { ...x, title: v } : x))}
                    placeholder="Title" className="text-[11px] font-bold text-gray-800 flex-1" />
                  <T1DatePeriodField value={en.datePeriod ?? ''} onChange={v => upEntries(section.entries.map((x, j) => j === i ? { ...x, datePeriod: v } : x))} accentColor={accentColor} isPreview={isPreview} />
                </div>
                {en.subtitle !== undefined && (
                  <EdLight value={en.subtitle} onChange={v => upEntries(section.entries.map((x, j) => j === i ? { ...x, subtitle: v } : x))}
                    placeholder="Subtitle" className="text-[10px] font-medium mb-1" style={{ color: accentColor }} />
                )}
              </div>
              {en.bullets.map((b, bi) => (
                <div key={bi} className="flex gap-1.5 items-start mt-0.5">
                  <span className="text-[10px] mt-0.5 shrink-0" style={{ color: accentColor }}>•</span>
                  <EdLight value={b} onChange={v => { const bl = [...en.bullets]; bl[bi] = v; upEntries(section.entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }}
                    multiline placeholder="Detail" className="text-[10px] text-gray-600 flex-1 leading-relaxed" />
                  {activeEntry === en.id && !isPreview && (
                    <button onClick={e => { e.stopPropagation(); upEntries(section.entries.map((x, j) => j === i ? { ...x, bullets: en.bullets.filter((_, k) => k !== bi) } : x)); }}
                      className="text-gray-300 hover:text-red-400 text-[10px] shrink-0 transition-colors">×</button>
                  )}
                </div>
              ))}
              {activeEntry === en.id && !isPreview && (
                <button onClick={e => { e.stopPropagation(); upEntries(section.entries.map((x, j) => j === i ? { ...x, bullets: [...en.bullets, 'New detail'] } : x)); }}
                  className="text-[9px] text-gray-400 hover:text-gray-600 mt-1 ml-3 transition-colors">+ bullet</button>
              )}
            </EntryBlock>
          ))}
          {!isPreview && <AddBtn onClick={addNew} label="Add Entry" />}
        </>
      )}
    </SectionWrapper>
  );
}

// ─── Key Achievements Section ───────────────────────────────────────────────────
export function KeyAchievementsSection({ entries, onChange, onDelete, onMoveSection, isFirst, isLast,
  accentColor, isPreview, activeSection, onActivateSection, activeEntry, onActivateEntry, label, onLabelChange }: {
  entries: { id: string; title: string; description: string }[]; onChange: (e: { id: string; title: string; description: string }[]) => void;
  onDelete: () => void; onMoveSection: (d: -1 | 1) => void;
  isFirst: boolean; isLast: boolean; accentColor: string; isPreview: boolean;
  activeSection: boolean; onActivateSection: () => void;
  activeEntry: string | null; onActivateEntry: (id: string | null) => void;
  label: string; onLabelChange: (v: string) => void;
}) {
  const addNew = () => onChange([...entries, { id: nanoid(), title: 'Achievement', description: 'Describe what you did.' }]);
  const up = (i: number, p: Partial<{ id: string; title: string; description: string }>) => onChange(entries.map((e, j) => j === i ? { ...e, ...p } : e));

  return (
    <SectionWrapper id="keyAchievements" isActive={activeSection} isPreview={isPreview} onClick={onActivateSection}>
      {activeSection && !isPreview && (
        <SectionToolbar onAddEntry={addNew} onMoveUp={() => onMoveSection(-1)} onMoveDown={() => onMoveSection(1)}
          onDelete={onDelete} isFirst={isFirst} isLast={isLast} canDelete />
      )}
      <MainSecHead label={label} onChange={onLabelChange} accentColor={accentColor} isPreview={isPreview} />
      {entries.map((ach, i) => (
        <EntryBlock key={ach.id} id={ach.id} index={i} arrKey="keyAchievements"
          isActive={activeEntry === ach.id} isPreview={isPreview}
          isFirst={i === 0} isLast={i === entries.length - 1}
          onActivate={() => onActivateEntry(ach.id)}
          onMoveUp={() => onChange(moveArr(entries, i, -1))} onMoveDown={() => onChange(moveArr(entries, i, 1))}
          onDelete={() => { onChange(entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
          onAddEntry={addNew} onReorder={(f, t) => onChange(reorder(entries, f, t))}>
          <div>
            <EdLight value={ach.title} onChange={v => up(i, { title: v })} placeholder="Achievement Title" className="text-[11px] font-bold text-gray-800 mb-0.5" />
            <EdLight value={ach.description} onChange={v => up(i, { description: v })} multiline placeholder="Description" className="text-[10px] text-gray-600 leading-relaxed" />
          </div>
        </EntryBlock>
      ))}
      {!isPreview && <AddBtn onClick={addNew} label="Add Achievement" />}
    </SectionWrapper>
  );
}

// ─── Certification Section ────────────────────────────────────────────────────
export function CertificationSection({ entries, onChange, onDelete, onMoveSection, isFirst, isLast,
  accentColor, isPreview, activeSection, onActivateSection, activeEntry, onActivateEntry, label, onLabelChange }: {
  entries: { id: string; courseTitle: string; institution: string }[]; onChange: (e: { id: string; courseTitle: string; institution: string }[]) => void;
  onDelete: () => void; onMoveSection: (d: -1 | 1) => void;
  isFirst: boolean; isLast: boolean; accentColor: string; isPreview: boolean;
  activeSection: boolean; onActivateSection: () => void;
  activeEntry: string | null; onActivateEntry: (id: string | null) => void;
  label: string; onLabelChange: (v: string) => void;
}) {
  const addNew = () => onChange([...entries, { id: nanoid(), courseTitle: 'Course Title', institution: 'Institution' }]);
  const up = (i: number, p: Partial<{ id: string; courseTitle: string; institution: string }>) => onChange(entries.map((e, j) => j === i ? { ...e, ...p } : e));

  return (
    <SectionWrapper id="certification" isActive={activeSection} isPreview={isPreview} onClick={onActivateSection}>
      {activeSection && !isPreview && (
        <SectionToolbar onAddEntry={addNew} onMoveUp={() => onMoveSection(-1)} onMoveDown={() => onMoveSection(1)}
          onDelete={onDelete} isFirst={isFirst} isLast={isLast} canDelete />
      )}
      <MainSecHead label={label} onChange={onLabelChange} accentColor={accentColor} isPreview={isPreview} />
      {entries.map((cert, i) => (
        <EntryBlock key={cert.id} id={cert.id} index={i} arrKey="certification"
          isActive={activeEntry === cert.id} isPreview={isPreview}
          isFirst={i === 0} isLast={i === entries.length - 1}
          onActivate={() => onActivateEntry(cert.id)}
          onMoveUp={() => onChange(moveArr(entries, i, -1))} onMoveDown={() => onChange(moveArr(entries, i, 1))}
          onDelete={() => { onChange(entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
          onAddEntry={addNew} onReorder={(f, t) => onChange(reorder(entries, f, t))}>
          <div>
            <div>
              <EdLight value={cert.courseTitle} onChange={v => up(i, { courseTitle: v })} placeholder="Course Title" className="text-[11px] font-bold text-gray-800" />
            </div>
            <div>
              <EdLight value={cert.institution} onChange={v => up(i, { institution: v })} placeholder="Institution" className="text-[10px] font-semibold mt-0.5" style={{ color: accentColor }} />
            </div>
          </div>
        </EntryBlock>
      ))}
      {!isPreview && <AddBtn onClick={addNew} label="Add Certification" />}
    </SectionWrapper>
  );
}

// ─── Signature Trace Block (Builder Mode Only) ────────────────────────────────
export function SignatureTraceBlock({ section, onDelete, onMoveSection, isFirst, isLast,
  accentColor, activeSection, onActivateSection, isSidebar = false }: {
  section: { id: string; label: string }; onDelete: () => void; onMoveSection: (d: -1 | 1) => void;
  isFirst: boolean; isLast: boolean; accentColor: string; 
  activeSection: boolean; onActivateSection: () => void; isSidebar?: boolean;
}) {
  return (
    <div className={`sec-wrapper group mt-3 relative rounded-lg border border-transparent transition-all duration-200 cursor-pointer ${activeSection ? 'bg-black/5 ring-1 ring-black/10' : 'hover:bg-black/5'}`} onClick={e => { e.stopPropagation(); onActivateSection(); }}>
      {activeSection && (
        <SectionToolbar onMoveUp={() => {}} onMoveDown={() => {}}
          onDelete={onDelete} isFirst={true} isLast={true} canDelete />
      )}
      <div className="w-full py-2 flex items-center justify-center">
        <div className="w-1/2 flex items-center justify-center gap-2 opacity-70 group-hover:opacity-100 transition-opacity">
          <div className="flex-1 h-[3px] rounded-full" style={{ backgroundColor: isSidebar ? 'rgba(255,255,255,0.2)' : accentColor }} />
          <span className={`text-[9px] font-bold tracking-widest uppercase ${isSidebar ? 'text-white/80' : 'text-gray-600'}`}>Signature attached here</span>
          <div className="flex-1 h-[3px] rounded-full" style={{ backgroundColor: isSidebar ? 'rgba(255,255,255,0.2)' : accentColor }} />
        </div>
      </div>
    </div>
  );
}
