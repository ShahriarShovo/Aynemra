'use client';
import React from 'react';
import { nanoid } from 'nanoid';
import {
  T2ExperienceEntry, T2EducationEntry,
  T2SkillColumn, T2LeadershipEntry, T2ExpBulletSection,
} from '../types';
import {
  Ed7, T2SectionHead, T2SectionToolbar, T2EntryToolbar,
  T2DraggableEntry, T2SectionWrapper, T2DateField, T2AddBtn, PlusIcon, TrashIcon,
} from './T2Primitives';
import { S } from '../../template-3/components/sections/FindMeOnlineSection';

function T2IconPickerButton({ iconKey, onChange, isPreview, size = 14, iconColor = 'text-gray-800', popupClasses = 'bg-white border-gray-200' }: { iconKey: string, onChange: (k: string) => void, isPreview: boolean, size?: number, iconColor?: string, popupClasses?: string }) {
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

function T2Slider({ pct, onChange, disabled }: { pct: number; onChange: (v: number) => void; disabled?: boolean; }) {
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
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { }
    setDragging(true); updateFromClientX(e.clientX);
  };
  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return; e.preventDefault(); e.stopPropagation(); updateFromClientX(e.clientX);
  };
  const handleUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return; e.stopPropagation(); setDragging(false);
    try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch { }
  };

  return (
    <div ref={ref} onPointerDown={handleDown} onPointerMove={handleMove} onPointerUp={handleUp} onPointerCancel={handleUp} onDragStart={e => { e.preventDefault(); e.stopPropagation(); }} draggable={false}
      className="relative flex items-center h-3 select-none" style={{ touchAction: 'none', cursor: disabled ? 'default' : 'pointer' }}>
      <div className="absolute inset-x-0 h-[2px] bg-gray-200 rounded-sm">
        <div className="h-[2px] rounded-sm pointer-events-none bg-black" style={{ width: `${pct}%` }} />
      </div>
      <div className="absolute w-2 h-2 rounded-full shadow-sm pointer-events-none bg-black" style={{ left: `calc(${pct}% - 4px)` }} />
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// Shared section props
interface SectionBaseProps {
  isFirst: boolean; isLast: boolean;
  isPreview: boolean; isActive: boolean;
  onActivate: () => void;
  onMoveSection: (d: -1 | 1) => void;
  onDelete: () => void;
  label: string; onLabelChange: (v: string) => void;
  activeEntry: string | null; onActivateEntry: (id: string | null) => void;
}

// ──────────────────────────────────────────────────────────────────────────────
// EXPERIENCE SECTION
// ──────────────────────────────────────────────────────────────────────────────
interface ExpSectionProps extends SectionBaseProps {
  entries: T2ExperienceEntry[];
  onChange: (e: T2ExperienceEntry[]) => void;
}

function newExp(): T2ExperienceEntry {
  return {
    id: nanoid(),
    title: 'Your Designation',
    company: 'Company Name',
    companyIcon: 'C',
    datePeriod: 'Jan 2018 – Present',
    location: 'Dhaka, Bangladesh',
    bulletSections: [
      {
        label: 'Achievements:',
        bullets: [
          'Lorem ipsum dolor sit 6M amet, consectetur adipiscing elit, sed do eiusmodsed do eiusmo tempor 100k incididunt ut.',
          'labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrudquis nostrud 90% exercitation YOURCV.NET.',
        ],
      },
      {
        label: 'Responsibilities:',
        bullets: [
          'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla officia deseruntpariatur.',
          'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officiestest a deserunt mollit animani id estest est.',
        ],
      },
    ],
  };
}

export function T2ExperienceSection({ entries, onChange, label, onLabelChange, isFirst, isLast, isPreview, isActive, onActivate, onMoveSection, onDelete, activeEntry, onActivateEntry }: ExpSectionProps) {
  const reorder = (f: number, t: number) => {
    const a = [...entries]; const [m] = a.splice(f, 1); a.splice(t, 0, m); onChange(a);
  };
  const upEntry = (i: number, patch: Partial<T2ExperienceEntry>) => {
    onChange(entries.map((e, j) => j === i ? { ...e, ...patch } : e));
  };
  const upBulletSection = (ei: number, si: number, patch: Partial<T2ExpBulletSection>) => {
    const newSections = entries[ei].bulletSections.map((s, j) => j === si ? { ...s, ...patch } : s);
    upEntry(ei, { bulletSections: newSections });
  };
  const upBullet = (ei: number, si: number, bi: number, v: string) => {
    const bullets = [...entries[ei].bulletSections[si].bullets];
    bullets[bi] = v;
    upBulletSection(ei, si, { bullets });
  };

  return (
    <T2SectionWrapper isActive={isActive} isPreview={isPreview} onClick={onActivate}>
      {isActive && !activeEntry && !isPreview && (
        <T2SectionToolbar
          onAddEntry={() => onChange([...entries, newExp()])}
          onMoveUp={() => onMoveSection(-1)} onMoveDown={() => onMoveSection(1)}
          onDelete={onDelete} isFirst={isFirst} isLast={isLast} canDelete={true}
        />
      )}
      <T2SectionHead label={label} onChange={onLabelChange} />

      {entries.map((exp, ei) => {
        const isEntryActive = activeEntry === exp.id;
        return (
          <T2DraggableEntry key={exp.id} index={ei} arrKey="exp" onReorder={reorder} isActive={isEntryActive} isPreview={isPreview}>
            <div
              className={`relative mb-3 ${!isPreview ? 'group cursor-move' : ''}`}
              onClick={e => { e.stopPropagation(); if (!isPreview) onActivateEntry(exp.id); }}
            >
              {!isPreview && (
                <div className={`absolute -inset-1.5 rounded pointer-events-none transition-all z-0 ${isEntryActive ? 'border border-brand-green/40 bg-green-50/20' : 'border border-transparent group-hover:border-gray-100'}`} />
              )}
              <div className={`relative ${isEntryActive ? 'z-50' : 'z-10'}`}>
                {isEntryActive && !isPreview && (
                  <T2EntryToolbar
                    onAddEntry={() => onChange([...entries.slice(0, ei + 1), newExp(), ...entries.slice(ei + 1)])}
                    onMoveUp={() => reorder(ei, ei - 1)} onMoveDown={() => reorder(ei, ei + 1)}
                    onDelete={() => { onChange(entries.filter((_, j) => j !== ei)); onActivateEntry(null); }}
                    isFirst={ei === 0} isLast={ei === entries.length - 1}
                  />
                )}

                <div data-page-breakable data-keep-next>
                  {/* Title row */}
                  <div className="flex justify-between items-start gap-2">
                    <Ed7 value={exp.title} onChange={v => upEntry(ei, { title: v })} placeholder="Your Designation"
                      className="text-[11px] font-bold text-black" />
                    <T2DateField value={exp.datePeriod} onChange={v => upEntry(ei, { datePeriod: v })} isPreview={isPreview} />
                  </div>

                  {/* Company + Location row */}
                  <div className="flex justify-between items-center gap-2 mb-1">
                    <div className="flex items-center gap-1.5">
                      {/* Company icon badge */}
                      <div className="w-4 h-4 rounded-sm flex items-center justify-center bg-gray-800 shrink-0">
                        <Ed7 value={exp.companyIcon ?? ''} onChange={v => upEntry(ei, { companyIcon: v })} placeholder="C"
                          className="text-[7px] font-bold text-white" />
                      </div>
                      <Ed7 value={exp.company} onChange={v => upEntry(ei, { company: v })} placeholder="Company Name"
                        className="text-[11px] font-bold text-gray-900" />
                    </div>
                    <Ed7 value={exp.location} onChange={v => upEntry(ei, { location: v })} placeholder="Location"
                      className="text-[10px] text-gray-600 shrink-0" />
                  </div>
                </div>

                {/* Bullet sections (Achievements / Responsibilities) */}
                {exp.bulletSections.map((bs, si) => (
                  <div key={si} className="mb-1">
                    <div className="relative flex items-center gap-1 justify-between" data-page-breakable data-keep-next>
                      <Ed7 value={bs.label} onChange={v => upBulletSection(ei, si, { label: v })} placeholder="Sub-section label"
                        className="text-[10px] font-bold text-black" />
                      {isEntryActive && !isPreview && (
                        <div className="absolute right-0 top-0 flex gap-1 bg-white">
                          <button type="button" onClick={e => { e.stopPropagation(); const newSections = [...exp.bulletSections, { label: 'New Sub-section:', bullets: [''] }]; upEntry(ei, { bulletSections: newSections }); }}
                            className="text-[9px] text-gray-400 hover:text-[var(--accent-color)] px-1 py-0.5 rounded transition-colors">
                            + sub
                          </button>
                          {exp.bulletSections.length > 1 && (
                            <button type="button" onClick={e => { e.stopPropagation(); const newSections = exp.bulletSections.filter((_, j) => j !== si); upEntry(ei, { bulletSections: newSections }); }}
                              className="text-[9px] text-gray-400 hover:text-red-500 px-1 py-0.5 rounded hover:bg-red-50 transition-colors">
                              ✕
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    {bs.bullets.map((b, bi) => (
                      <div key={bi} data-page-breakable className="relative flex gap-1.5 items-start">
                        <span className="text-[10px] mt-px shrink-0">•</span>
                        <div className="flex-1 flex items-start gap-1">
                          <Ed7 value={b} onChange={v => upBullet(ei, si, bi, v)} placeholder="Bullet point" multiline
                            className="text-[10px] text-gray-700 flex-1 leading-relaxed" />
                          {isEntryActive && !isPreview && (
                            <div className="absolute left-full top-0 ml-0.5 flex gap-0.5 bg-white rounded shadow-sm">
                              <button type="button" onClick={e => { e.stopPropagation(); const bullets = [...bs.bullets, '']; upBulletSection(ei, si, { bullets }); }}
                                className="text-gray-300 hover:text-[var(--accent-color)] transition-colors p-0.5"><PlusIcon /></button>
                              {bs.bullets.length > 1 && (
                                <button type="button" onClick={e => { e.stopPropagation(); const bullets = bs.bullets.filter((_, j) => j !== bi); upBulletSection(ei, si, { bullets }); }}
                                  className="text-gray-300 hover:text-red-400 transition-colors p-0.5"><TrashIcon /></button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            {ei < entries.length - 1 && <div className="border-b border-gray-100 my-1 relative z-10" />}
          </T2DraggableEntry>
        );
      })}
    </T2SectionWrapper>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// EDUCATION SECTION
// ──────────────────────────────────────────────────────────────────────────────
interface EduSectionProps extends SectionBaseProps {
  entries: T2EducationEntry[];
  onChange: (e: T2EducationEntry[]) => void;
}
function newEdu(): T2EducationEntry {
  return { id: nanoid(), degree: 'MBA in Lorem-', school: 'North South University', year: '2018', gpa: 'CGPA: 3.50/4' };
}

export function T2EducationSection({ entries, onChange, label, onLabelChange, isFirst, isLast, isPreview, isActive, onActivate, onMoveSection, onDelete, activeEntry, onActivateEntry }: EduSectionProps) {
  const upEntry = (i: number, patch: Partial<T2EducationEntry>) =>
    onChange(entries.map((e, j) => j === i ? { ...e, ...patch } : e));

  return (
    <T2SectionWrapper isActive={isActive} isPreview={isPreview} onClick={onActivate}>
      {isActive && !activeEntry && !isPreview && (
        <T2SectionToolbar
          onAddEntry={() => onChange([...entries, newEdu()])}
          onMoveUp={() => onMoveSection(-1)} onMoveDown={() => onMoveSection(1)}
          onDelete={onDelete} isFirst={isFirst} isLast={isLast} canDelete={true}
        />
      )}
      <T2SectionHead label={label} onChange={onLabelChange} />

      {entries.map((edu, i) => {
        const isEntryActive = activeEntry === edu.id;
        return (
          <div key={edu.id}
            data-page-breakable
            className={`relative flex items-baseline gap-1 flex-wrap mb-1 ${!isPreview ? 'group cursor-move' : ''}`}
            onClick={e => { e.stopPropagation(); if (!isPreview) onActivateEntry(edu.id); }}>
            {!isPreview && (
              <div className={`absolute -inset-x-1.5 -inset-y-1 rounded pointer-events-none transition-all z-0 ${isEntryActive ? 'border border-brand-green/30 bg-green-50/10' : 'border border-transparent group-hover:border-gray-100'}`} />
            )}
            {isEntryActive && !isPreview && (
              <div className="absolute inset-x-0 top-0 z-20">
                <T2EntryToolbar
                  onAddEntry={() => onChange([...entries.slice(0, i + 1), newEdu(), ...entries.slice(i + 1)])}
                  onMoveUp={() => { const a = [...entries];[a[i], a[i - 1]] = [a[i - 1], a[i]]; onChange(a); }}
                  onMoveDown={() => { const a = [...entries];[a[i], a[i + 1]] = [a[i + 1], a[i]]; onChange(a); }}
                  onDelete={() => { onChange(entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
                  isFirst={i === 0} isLast={i === entries.length - 1}
                />
              </div>
            )}
            {/* Degree bold | Year | School | CGPA */}
            <Ed7 value={edu.degree} onChange={v => upEntry(i, { degree: v })} placeholder="Degree in Field-"
              className="text-[10.5px] font-bold text-black" />
            <span className="text-[10.5px] font-bold text-black">{edu.year}</span>
            <span className="text-[10.5px] text-black">|</span>
            <Ed7 value={edu.school} onChange={v => upEntry(i, { school: v })} placeholder="University Name"
              className="text-[10.5px] text-black" />
            <span className="text-[10.5px] text-black">|</span>
            <Ed7 value={edu.gpa} onChange={v => upEntry(i, { gpa: v })} placeholder="CGPA: 0.00/4"
              className="relative z-10 text-[10.5px] text-black" />
          </div>
        );
      })}
    </T2SectionWrapper>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// CORE SKILLS SECTION (3-column bullet grid)
// ──────────────────────────────────────────────────────────────────────────────
interface CoreSkillsProps extends SectionBaseProps {
  columns: T2SkillColumn[];
  onChange: (c: T2SkillColumn[]) => void;
}

export function T2CoreSkillsSection({ columns, onChange, label, onLabelChange, isFirst, isLast, isPreview, isActive, onActivate, onMoveSection, onDelete, activeEntry }: CoreSkillsProps) {
  const upCol = (i: number, skills: string[]) =>
    onChange(columns.map((c, j) => j === i ? { ...c, skills } : c));

  return (
    <T2SectionWrapper isActive={isActive} isPreview={isPreview} onClick={onActivate}>
      {isActive && !activeEntry && !isPreview && (
        <T2SectionToolbar
          onMoveUp={() => onMoveSection(-1)} onMoveDown={() => onMoveSection(1)}
          onDelete={onDelete} isFirst={isFirst} isLast={isLast} canDelete={true}
        />
      )}
      <T2SectionHead label={label} onChange={onLabelChange} />
      <div className="grid grid-cols-3 gap-2">
        {columns.map((col, ci) => (
          <div key={col.id}>
            {col.skills.map((sk, si) => (
              <div key={si} className="relative group/row flex gap-1 items-start" data-page-breakable>
                <span className="text-[10px] shrink-0 mt-px">•</span>
                <div className="flex-1 flex items-start gap-1">
                  <Ed7 value={sk} onChange={v => { const s = [...col.skills]; s[si] = v; upCol(ci, s); }}
                    placeholder="Skill" multiline className="text-[10px] text-gray-700 flex-1 leading-relaxed" />
                  {isActive && !isPreview && (
                    <div className="absolute right-0 bottom-full z-20 flex gap-0.5 bg-white border border-gray-200 rounded shadow-sm opacity-0 pointer-events-none group-hover/row:opacity-100 group-hover/row:pointer-events-auto">
                      <button type="button" onClick={e => { e.stopPropagation(); upCol(ci, [...col.skills, '']); }}
                        className="text-gray-300 hover:text-[var(--accent-color)] transition-colors p-0.5"><PlusIcon /></button>
                      {col.skills.length > 1 && (
                        <button type="button" onClick={e => { e.stopPropagation(); upCol(ci, col.skills.filter((_, j) => j !== si)); }}
                          className="text-gray-300 hover:text-red-400 transition-colors p-0.5"><TrashIcon /></button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </T2SectionWrapper>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// TECHNICAL SKILLS SECTION (inline text)
// ──────────────────────────────────────────────────────────────────────────────
interface TechSkillsProps extends SectionBaseProps {
  content: string;
  onChange: (v: string) => void;
}

export function T2TechnicalSkillsSection({ content, onChange, label, onLabelChange, isFirst, isLast, isPreview, isActive, onActivate, onMoveSection, onDelete, activeEntry }: TechSkillsProps) {
  const skills = content ? content.split(' • ') : [''];

  const upSkill = (i: number, v: string) => {
    const s = [...skills]; s[i] = v; onChange(s.join(' • '));
  };
  const addSkill = (i: number) => {
    const s = [...skills]; s.splice(i + 1, 0, ''); onChange(s.join(' • '));
  };
  const rmSkill = (i: number) => {
    if (skills.length <= 1) return;
    const s = skills.filter((_, j) => j !== i); onChange(s.join(' • '));
  };

  return (
    <T2SectionWrapper isActive={isActive} isPreview={isPreview} onClick={onActivate}>
      {isActive && !activeEntry && !isPreview && (
        <T2SectionToolbar
          onMoveUp={() => onMoveSection(-1)} onMoveDown={() => onMoveSection(1)}
          onDelete={onDelete} isFirst={isFirst} isLast={isLast} canDelete={true}
        />
      )}
      <T2SectionHead label={label} onChange={onLabelChange} />

      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 w-full text-[10px] text-gray-700 leading-relaxed" data-page-breakable>
        {skills.map((sk, i) => (
          <React.Fragment key={i}>
            <div className={`relative group/tech flex items-center gap-1 ${isActive && !isPreview ? 'bg-gray-50/50 hover:bg-gray-100 rounded px-1 -mx-1 transition-colors' : ''}`}>
              <Ed7 value={sk} onChange={v => upSkill(i, v)} placeholder="Skill" />
              {isActive && !isPreview && (
                <div className="absolute right-0 bottom-full z-20 flex bg-white border border-gray-200 rounded shadow-sm opacity-0 pointer-events-none group-hover/tech:opacity-100 group-hover/tech:pointer-events-auto">
                  <button type="button" onClick={e => { e.stopPropagation(); addSkill(i); }}
                    className="text-gray-300 hover:text-[var(--accent-color)] transition-colors p-0.5"><PlusIcon /></button>
                  {skills.length > 1 && (
                    <button type="button" onClick={e => { e.stopPropagation(); rmSkill(i); }}
                      className="text-gray-300 hover:text-red-400 transition-colors p-0.5"><TrashIcon /></button>
                  )}
                </div>
              )}
            </div>
            {i < skills.length - 1 && <span className="mx-0.5">•</span>}
          </React.Fragment>
        ))}
      </div>
    </T2SectionWrapper>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// LEADERSHIP & EXTRACURRICULAR SECTION
// ──────────────────────────────────────────────────────────────────────────────
interface LeadershipProps extends SectionBaseProps {
  entries: T2LeadershipEntry[];
  onChange: (e: T2LeadershipEntry[]) => void;
}
function newLeadership(): T2LeadershipEntry {
  return { id: nanoid(), role: 'Vice President', description: 'Production and Operations Club – Managed inter-university event execution.' };
}

export function T2LeadershipSection({ entries, onChange, label, onLabelChange, isFirst, isLast, isPreview, isActive, onActivate, onMoveSection, onDelete, activeEntry, onActivateEntry }: LeadershipProps) {
  const upEntry = (i: number, patch: Partial<T2LeadershipEntry>) =>
    onChange(entries.map((e, j) => j === i ? { ...e, ...patch } : e));

  return (
    <T2SectionWrapper isActive={isActive} isPreview={isPreview} onClick={onActivate}>
      {isActive && !activeEntry && !isPreview && (
        <T2SectionToolbar
          onAddEntry={() => onChange([...entries, newLeadership()])}
          onMoveUp={() => onMoveSection(-1)} onMoveDown={() => onMoveSection(1)}
          onDelete={onDelete} isFirst={isFirst} isLast={isLast} canDelete={true}
        />
      )}
      <T2SectionHead label={label} onChange={onLabelChange} />

      {entries.map((ld, i) => {
        const isEntryActive = activeEntry === ld.id;
        return (
          <div key={ld.id}
            data-page-breakable
            className={`relative flex gap-1 items-start mb-1 ${!isPreview ? 'group cursor-move' : ''}`}
            onClick={e => { e.stopPropagation(); if (!isPreview) onActivateEntry(ld.id); }}>
            {!isPreview && (
              <div className={`absolute -inset-x-1 -inset-y-0.5 rounded pointer-events-none transition-all z-0 ${isEntryActive ? 'border border-brand-green/30 bg-green-50/10' : 'border border-transparent group-hover:border-gray-100'}`} />
            )}
            <div className="relative z-10 flex-1">
              {isEntryActive && !isPreview && (
                <T2EntryToolbar
                  onAddEntry={() => onChange([...entries.slice(0, i + 1), newLeadership(), ...entries.slice(i + 1)])}
                  onMoveUp={() => { const a = [...entries];[a[i], a[i - 1]] = [a[i - 1], a[i]]; onChange(a); }}
                  onMoveDown={() => { const a = [...entries];[a[i], a[i + 1]] = [a[i + 1], a[i]]; onChange(a); }}
                  onDelete={() => { onChange(entries.filter((_, j) => j !== i)); onActivateEntry(null); }}
                  isFirst={i === 0} isLast={i === entries.length - 1}
                />
              )}
              <div className="flex gap-0 items-start flex-wrap">
                <Ed7 value={ld.role} onChange={v => upEntry(i, { role: v })} placeholder="Role"
                  className="text-[10.5px] font-bold text-black" />
                <span className="text-[10.5px] text-black mx-1">|</span>
                <Ed7 value={ld.description} onChange={v => upEntry(i, { description: v })} placeholder="Organization – Description" multiline
                  className="text-[10.5px] text-gray-700 flex-1" />
              </div>
            </div>
          </div>
        );
      })}
    </T2SectionWrapper>
  );
}

// ──────────────────────────────────────────────────────────────────────────────
// CUSTOM SECTION (freeform)
// ──────────────────────────────────────────────────────────────────────────────
interface CustomSectionProps extends SectionBaseProps {
  id: string;
  entries: import('../types').T2CustomSectionEntry[];
  onEntriesChange: (entries: import('../types').T2CustomSectionEntry[]) => void;
  fields?: import('../../template-3/types').CustomSectionFields;
}

export function T2CustomSection({ label, entries = [], id, onLabelChange, onEntriesChange, fields, isFirst, isLast, isPreview, isActive, onActivate, onMoveSection, onDelete, activeEntry, onActivateEntry }: CustomSectionProps) {
  const upEntries = (newEntries: import('../types').T2CustomSectionEntry[]) => onEntriesChange(newEntries);
  const newCustomEntry = (): import('../types').T2CustomSectionEntry => {
    const type = id.split('-')[1] || 'custom';
    const base = { id: nanoid(), title: 'Title', bullets: [] as string[] };
    if (type === 'books') return { ...base, title: 'Book Title', subtitle: 'Author Name' };
    if (type === 'strengths') return { ...base, title: 'Go-getter', bullets: ['Always looking for new challenges.'] };
    if (type === 'volunteering') return { ...base, title: 'Executive Member | AIESEC', subtitle: 'New York', datePeriod: '2020 - 2021', bullets: ['Organized local community events.'] };
    if (type === 'additionalExperience') return { ...base, title: 'Freelance Web Developer', subtitle: 'Remote', datePeriod: '2018 - 2020', bullets: ['Built responsive websites for clients.', 'Maintained server infrastructure.'] };
    if (type === 'industryExpertise') return { ...base, title: 'Leadership', bullets: ['85'] };
    if (type === 'myTime') return { ...base, title: 'Designing', bullets: ['40'] };
    if (type === 'awards') return { ...base, title: "Dean's List", subtitle: 'Cornell School of Engineering' };
    if (type === 'findMeOnline') return { ...base, title: 'Facebook', subtitle: 'username' };
    if (type === 'certifications') return { ...base, title: 'Google Analytics', subtitle: 'Google', bullets: ['Individual Qualification'] };
    if (type === 'references') return { ...base, title: 'Thomas Brown', subtitle: 't.brown@example.com', bullets: ['+1 234 567 890'] };
    if (type === 'publications') return { ...base, title: 'Dublin 101', subtitle: 'Dublin Globe', datePeriod: '2022', bullets: ['An overview of living in Dublin.'] };
    if (type === 'projects') return { ...base, title: 'Tesla Model S for Kids', bullets: ['Designed a battery management system.', 'Improved efficiency by 20%.'] };
    if (type === 'signature') return { ...base, title: 'Your Signature' };
    if (type === 'additionalSkills') return { ...base, title: 'Frontend', subtitle: 'React, Next.js, Tailwind CSS' };
    if (type === 'custom' && fields) {
      return {
        ...base,
        title: fields.title ? 'Custom Title' : '',
        subtitle: undefined,
        datePeriod: fields.date ? 'Date' : undefined,
        icon: fields.icon ? 'star' : undefined,
        bullets: fields.description ? ['Description of this entry.'] : [],
      };
    }
    return { ...base, title: 'Custom Title', datePeriod: 'Date' };
  };
  const addNew = () => upEntries([...entries, newCustomEntry()]);

  const moveArr = <T,>(arr: T[], from: number, dir: number): T[] => {
    const to = from + dir;
    if (to < 0 || to >= arr.length) return arr;
    const n = [...arr];[n[from], n[to]] = [n[to], n[from]]; return n;
  };
  const reorder = <T,>(arr: T[], f: number, t: number): T[] => {
    const n = [...arr]; const [m] = n.splice(f, 1); n.splice(t, 0, m); return n;
  };

  return (
    <T2SectionWrapper isActive={isActive} isPreview={isPreview} onClick={onActivate}>
      {isActive && !activeEntry && !isPreview && (
        <T2SectionToolbar
          onAddEntry={addNew}
          onMoveUp={() => onMoveSection(-1)} onMoveDown={() => onMoveSection(1)}
          onDelete={onDelete} isFirst={isFirst} isLast={isLast} canDelete={true}
        />
      )}
      <T2SectionHead label={label} onChange={onLabelChange} />

      {id.includes('signature') ? (
        <div className="flex justify-end mt-2 mb-2" data-page-breakable>
          <div className="flex flex-col items-center">
            <label className={isPreview ? 'block' : 'block cursor-pointer'} title="Click to upload a signature image">
              <div className="h-16 min-w-[160px] flex items-end justify-center mb-1">
                {entries[0]?.bullets?.[0] ? (
                  <img src={entries[0].bullets[0]} alt="Signature" className="h-14 object-contain mix-blend-multiply" />
                ) : !isPreview ? (
                  <span className="text-[10px] text-gray-400 italic border border-dashed border-gray-300 rounded px-3 py-4 w-full text-center hover:border-[var(--accent-color)] hover:bg-gray-50/50 transition-colors">
                    Upload signature
                  </span>
                ) : null}
              </div>
              {!isPreview && (
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = ev => upEntries([{ ...entries[0], id: entries[0]?.id || '1', bullets: [ev.target?.result as string, ...(entries[0]?.bullets?.slice(1) || [])] }]);
                      reader.readAsDataURL(file);
                    }
                  }}
                />
              )}
            </label>
            <div className="w-40 h-[1px] bg-gray-300 mt-1 mb-2" />
            <Ed7
              value={entries[0]?.title || 'Your Name'}
              onChange={v => upEntries([{ ...entries[0], id: entries[0]?.id || '1', title: v }])}
              placeholder="Your Name"
              className="text-[12px] text-gray-700 font-medium text-center block"
            />
            <Ed7
              value={entries[0]?.datePeriod || ''}
              onChange={v => upEntries([{ ...entries[0], id: entries[0]?.id || '1', datePeriod: v }])}
              placeholder="Date (Optional)"
              className="text-[10px] text-gray-400 text-center block mt-0.5"
            />
          </div>
        </div>
      ) : id.includes('myTime') ? (
        <>
          <div className="flex items-center mt-2" data-page-breakable>
            {(() => {
              const count = Math.max(1, entries.length);
              const R = 35;
              const C = 2 * Math.PI * R;
              const len = C / count;
              const gap = 3;
              const cx = 80, cy = 80;
              const mid = Math.ceil(entries.length / 2);
              const leftItems = entries.slice(0, mid);
              const rightItems = entries.slice(mid);

              return (
                <>
                  <svg width={160} height={160} viewBox="0 0 160 160" className="shrink-0 overflow-visible">
                    {entries.map((it, i) => {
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
                          <T2DraggableEntry key={en.id} index={i} arrKey="custom" onReorder={(f, t) => upEntries(reorder(entries, f, t))} isActive={activeEntry === en.id} isPreview={isPreview}>
                            <div className={`relative ${!isPreview ? 'group cursor-move' : ''}`} onClick={e => { e.stopPropagation(); if (!isPreview) onActivateEntry(en.id); }}>
                              {!isPreview && <div className={`absolute -inset-1.5 rounded pointer-events-none transition-all z-0 ${activeEntry === en.id ? 'border border-brand-green/40 bg-green-50/20' : 'border border-transparent group-hover:border-gray-100'}`} />}
                              <div className={`relative ${activeEntry === en.id ? 'z-50' : 'z-10'}`}>
                                {activeEntry === en.id && !isPreview && (
                                  <T2EntryToolbar onAddEntry={() => upEntries([...entries.slice(0, i + 1), newCustomEntry(), ...entries.slice(i + 1)])} onMoveUp={() => upEntries(moveArr(entries, i, -1))} onMoveDown={() => upEntries(moveArr(entries, i, 1))} onDelete={() => { upEntries(entries.filter((_, j) => j !== i)); onActivateEntry(null); }} isFirst={i === 0} isLast={i === entries.length - 1} />
                                )}
                                <div className="flex items-start gap-2 py-0.5 min-w-0 w-full">
                                  <div className="w-[18px] h-[18px] rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-[1px]">{String.fromCharCode(65 + i)}</div>
                                  <Ed7 value={en.title} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Activity / Initiative" className="text-[11px] font-bold text-gray-900 leading-tight flex-1 min-w-0 block" />
                                </div>
                              </div>
                            </div>
                          </T2DraggableEntry>
                        );
                      })}
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      {rightItems.map((en, idx) => {
                        const i = mid + idx;
                        return (
                          <T2DraggableEntry key={en.id} index={i} arrKey="custom" onReorder={(f, t) => upEntries(reorder(entries, f, t))} isActive={activeEntry === en.id} isPreview={isPreview}>
                            <div className={`relative ${!isPreview ? 'group cursor-move' : ''}`} onClick={e => { e.stopPropagation(); if (!isPreview) onActivateEntry(en.id); }}>
                              {!isPreview && <div className={`absolute -inset-1.5 rounded pointer-events-none transition-all z-0 ${activeEntry === en.id ? 'border border-brand-green/40 bg-green-50/20' : 'border border-transparent group-hover:border-gray-100'}`} />}
                              <div className={`relative ${activeEntry === en.id ? 'z-50' : 'z-10'}`}>
                                {activeEntry === en.id && !isPreview && (
                                  <T2EntryToolbar onAddEntry={() => upEntries([...entries.slice(0, i + 1), newCustomEntry(), ...entries.slice(i + 1)])} onMoveUp={() => upEntries(moveArr(entries, i, -1))} onMoveDown={() => upEntries(moveArr(entries, i, 1))} onDelete={() => { upEntries(entries.filter((_, j) => j !== i)); onActivateEntry(null); }} isFirst={i === 0} isLast={i === entries.length - 1} />
                                )}
                                <div className="flex items-start gap-2 py-0.5 min-w-0 w-full">
                                  <div className="w-[18px] h-[18px] rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold shrink-0 mt-[1px]">{String.fromCharCode(65 + i)}</div>
                                  <Ed7 value={en.title} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Activity / Initiative" className="text-[11px] font-bold text-gray-900 leading-tight flex-1 min-w-0 block" />
                                </div>
                              </div>
                            </div>
                          </T2DraggableEntry>
                        );
                      })}
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </>
      ) : id.includes('awards') ? (
        <>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {entries.map((en, i) => (
              <T2DraggableEntry breakable key={en.id} index={i} arrKey="custom" onReorder={(f, t) => upEntries(reorder(entries, f, t))} isActive={activeEntry === en.id} isPreview={isPreview}>
                <div className={`relative h-full ${!isPreview ? 'group cursor-move' : ''}`} onClick={e => { e.stopPropagation(); if (!isPreview) onActivateEntry(en.id); }}>
                  {!isPreview && <div className={`absolute -inset-1.5 rounded pointer-events-none transition-all z-0 ${activeEntry === en.id ? 'border border-brand-green/40 bg-green-50/20' : 'border border-transparent group-hover:border-gray-100'}`} />}
                  <div className={`relative h-full flex flex-col ${activeEntry === en.id ? 'z-50' : 'z-10'}`}>
                    {activeEntry === en.id && !isPreview && (
                      <T2EntryToolbar onAddEntry={() => upEntries([...entries.slice(0, i + 1), newCustomEntry(), ...entries.slice(i + 1)])} onMoveUp={() => upEntries(moveArr(entries, i, -1))} onMoveDown={() => upEntries(moveArr(entries, i, 1))} onDelete={() => { upEntries(entries.filter((_, j) => j !== i)); onActivateEntry(null); }} isFirst={i === 0} isLast={i === entries.length - 1} />
                    )}
                    <div className="flex gap-[5px] items-center px-2 py-[6px] border border-gray-200 rounded-[3px] bg-white w-full h-full">
                      <div className="shrink-0 flex items-center justify-center">
                        <T2IconPickerButton iconKey={en.subtitle || ''} onChange={k => upEntries(entries.map((x, j) => j === i ? { ...x, subtitle: k } : x))} isPreview={isPreview} size={14} />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <Ed7 value={en.title} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Award Name" className="text-[11px] font-bold text-gray-900 block" />
                      </div>
                    </div>
                  </div>
                </div>
              </T2DraggableEntry>
            ))}
          </div>
        </>
      ) : id.includes('strengths') ? (
        <>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {entries.map((en, i) => (
              <T2DraggableEntry breakable key={en.id} index={i} arrKey="custom" onReorder={(f, t) => upEntries(reorder(entries, f, t))} isActive={activeEntry === en.id} isPreview={isPreview}>
                <div className={`relative h-full ${!isPreview ? 'group cursor-move' : ''}`} onClick={e => { e.stopPropagation(); if (!isPreview) onActivateEntry(en.id); }}>
                  {!isPreview && <div className={`absolute -inset-1.5 rounded pointer-events-none transition-all z-0 ${activeEntry === en.id ? 'border border-brand-green/40 bg-green-50/20' : 'border border-transparent group-hover:border-gray-100'}`} />}
                  <div className={`relative h-full flex flex-col ${activeEntry === en.id ? 'z-50' : 'z-10'}`}>
                    {activeEntry === en.id && !isPreview && (
                      <T2EntryToolbar onAddEntry={() => upEntries([...entries.slice(0, i + 1), newCustomEntry(), ...entries.slice(i + 1)])} onMoveUp={() => upEntries(moveArr(entries, i, -1))} onMoveDown={() => upEntries(moveArr(entries, i, 1))} onDelete={() => { upEntries(entries.filter((_, j) => j !== i)); onActivateEntry(null); }} isFirst={i === 0} isLast={i === entries.length - 1} />
                    )}
                    <div className="flex gap-1.5 items-center w-full">
                      <div className="shrink-0 flex items-center justify-center">
                        <T2IconPickerButton iconKey={en.subtitle || ''} onChange={k => upEntries(entries.map((x, j) => j === i ? { ...x, subtitle: k } : x))} isPreview={isPreview} size={11} />
                      </div>
                      <Ed7 value={en.title} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Name" className="text-[11px] font-bold text-gray-900 block flex-1 min-w-0" />
                    </div>
                    <Ed7 value={en.bullets[0] || ''} onChange={v => { const bl = [...en.bullets]; bl[0] = v; upEntries(entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }} multiline placeholder="Description" className="text-[10px] text-gray-600 leading-[1.3] mt-[1px] block ml-[17px]" />
                  </div>
                </div>
              </T2DraggableEntry>
            ))}
          </div>
        </>
      ) : id.includes('industryExpertise') ? (
        <>
          <div className="grid grid-cols-3 gap-x-6 gap-y-1 mt-2">
            {entries.map((en, i) => {
              const pctMatch = (en.bullets[0] || '').match(/\d+/);
              const pct = pctMatch ? Math.min(100, Math.max(0, parseInt(pctMatch[0]))) : 50;
              return (
                <T2DraggableEntry breakable key={en.id} index={i} arrKey="custom" onReorder={(f, t) => upEntries(reorder(entries, f, t))} isActive={activeEntry === en.id} isPreview={isPreview}>
                  <div className={`relative w-full pt-1 pb-1 ${!isPreview ? 'group cursor-move' : ''}`} onClick={e => { e.stopPropagation(); if (!isPreview) onActivateEntry(en.id); }}>
                    {!isPreview && <div className={`absolute -inset-1.5 rounded pointer-events-none transition-all z-0 ${activeEntry === en.id ? 'border border-brand-green/40 bg-green-50/20' : 'border border-transparent group-hover:border-gray-100'}`} />}
                    <div className={`relative ${activeEntry === en.id ? 'z-50' : 'z-10'}`}>
                      {activeEntry === en.id && !isPreview && (
                        <T2EntryToolbar onAddEntry={() => upEntries([...entries.slice(0, i + 1), newCustomEntry(), ...entries.slice(i + 1)])} onMoveUp={() => upEntries(moveArr(entries, i, -1))} onMoveDown={() => upEntries(moveArr(entries, i, 1))} onDelete={() => { upEntries(entries.filter((_, j) => j !== i)); onActivateEntry(null); }} isFirst={i === 0} isLast={i === entries.length - 1} />
                      )}
                      <Ed7 value={en.title} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Skill" className="text-[11px] font-bold text-gray-900 block mb-1.5" />
                      <T2Slider pct={pct} disabled={isPreview} onChange={v => { const bl = [...en.bullets]; bl[0] = v.toString(); upEntries(entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }} />
                    </div>
                  </div>
                </T2DraggableEntry>
              );
            })}
          </div>
        </>
      ) : id.includes('books') ? (
        <>
          <div className="grid grid-cols-3 gap-3 mt-2">
            {entries.map((en, i) => (
              <T2DraggableEntry breakable key={en.id} index={i} arrKey="custom" onReorder={(f, t) => upEntries(reorder(entries, f, t))} isActive={activeEntry === en.id} isPreview={isPreview}>
                <div className={`relative flex gap-0 rounded-[3px] border overflow-hidden h-[80px] bg-white ${!isPreview ? 'group cursor-move' : ''} ${activeEntry === en.id && !isPreview ? 'border-brand-green/60 shadow-[0_0_0_2px_rgba(34,197,94,0.15)]' : 'border-gray-200'}`} onClick={e => { e.stopPropagation(); if (!isPreview) onActivateEntry(en.id); }}>
                  <div className="relative z-10 w-[45%] shrink-0">
                    {activeEntry === en.id && !isPreview && (
                      <T2EntryToolbar onAddEntry={() => upEntries([...entries.slice(0, i + 1), newCustomEntry(), ...entries.slice(i + 1)])} onMoveUp={() => upEntries(moveArr(entries, i, -1))} onMoveDown={() => upEntries(moveArr(entries, i, 1))} onDelete={() => { upEntries(entries.filter((_, j) => j !== i)); onActivateEntry(null); }} isFirst={i === 0} isLast={i === entries.length - 1} />
                    )}
                    <label className="w-full h-full bg-gray-50 flex flex-col items-center justify-center cursor-pointer group/bk border-r border-gray-100">
                      {en.bullets[0] ? (
                        <img src={en.bullets[0]} alt="cover" className="w-full h-full object-cover" />
                      ) : (
                        <svg className="w-5 h-5 text-gray-300 group-hover/bk:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                      )}
                      {!isPreview && (
                        <input type="file" accept="image/*" className="sr-only" onChange={e => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = ev => {
                              const bl = [...en.bullets]; bl[0] = ev.target?.result as string;
                              upEntries(entries.map((x, j) => j === i ? { ...x, bullets: bl } : x));
                            };
                            reader.readAsDataURL(file);
                          }
                        }} />
                      )}
                    </label>
                  </div>
                  <div className="flex-1 min-w-0 p-2 flex flex-col justify-center bg-white z-10">
                    <Ed7 value={en.title} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Book Title" className="text-[10px] font-bold text-gray-900 block" />
                    <Ed7 value={en.subtitle || ''} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, subtitle: v } : x))} placeholder="Author/Year" className="text-[9px] text-gray-600 mt-0.5 block" />
                  </div>
                </div>
              </T2DraggableEntry>
            ))}
          </div>
        </>
      ) : id.includes('findMeOnline') ? (
        <>
          <div className="grid grid-cols-3 gap-2 mt-2">
            {entries.map((en, i) => (
              <T2DraggableEntry breakable key={en.id} index={i} arrKey="custom" onReorder={(f, t) => upEntries(reorder(entries, f, t))} isActive={activeEntry === en.id} isPreview={isPreview}>
                <div className={`relative flex gap-[5px] items-center px-2 py-[6px] border rounded-[3px] bg-white h-full ${!isPreview ? 'group cursor-move' : ''} ${activeEntry === en.id && !isPreview ? 'border-brand-green/60 shadow-[0_0_0_2px_rgba(34,197,94,0.15)]' : 'border-gray-200'}`} onClick={e => { e.stopPropagation(); if (!isPreview) onActivateEntry(en.id); }}>
                  <div className="relative z-10 flex gap-[5px] items-center w-full">
                    {activeEntry === en.id && !isPreview && (
                      <T2EntryToolbar onAddEntry={() => upEntries([...entries.slice(0, i + 1), newCustomEntry(), ...entries.slice(i + 1)])} onMoveUp={() => upEntries(moveArr(entries, i, -1))} onMoveDown={() => upEntries(moveArr(entries, i, 1))} onDelete={() => { upEntries(entries.filter((_, j) => j !== i)); onActivateEntry(null); }} isFirst={i === 0} isLast={i === entries.length - 1} />
                    )}
                    <T2IconPickerButton iconKey={en.bullets[0] || ''} onChange={k => { const bl = [...en.bullets]; bl[0] = k; upEntries(entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }} isPreview={isPreview} size={18} />
                    <div className="flex-1 min-w-0 flex flex-col justify-center">
                      <Ed7 value={en.title} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Network" className="text-[10px] font-bold text-gray-900 block" />
                      <Ed7 value={en.subtitle || ''} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, subtitle: v } : x))} placeholder="@username" className="text-[9px] text-gray-600 mt-[1px] block" />
                    </div>
                  </div>
                </div>
              </T2DraggableEntry>
            ))}
          </div>
        </>
      ) : id.includes('references') ? (
        <>
          <div className="grid gap-2 mt-2">
            {entries.map((en, i) => {
              const isEntryActive = activeEntry === en.id;
              return (
                <T2DraggableEntry breakable key={en.id} index={i} arrKey="custom" onReorder={(f, t) => upEntries(reorder(entries, f, t))} isActive={isEntryActive} isPreview={isPreview}>
                  <div className={`relative flex items-start justify-between py-1.5 ${!isPreview ? 'group cursor-move' : ''}`} onClick={e => { e.stopPropagation(); if (!isPreview) onActivateEntry(en.id); }}>
                    {!isPreview && <div className={`absolute -inset-1.5 rounded pointer-events-none transition-all z-0 ${isEntryActive ? 'border border-brand-green/40 bg-green-50/20' : 'border border-transparent group-hover:border-gray-100'}`} />}
                    <div className="relative z-10 flex-1 min-w-0 pr-4">
                      {isEntryActive && !isPreview && (
                        <T2EntryToolbar onAddEntry={() => upEntries([...entries.slice(0, i + 1), newCustomEntry(), ...entries.slice(i + 1)])} onMoveUp={() => upEntries(moveArr(entries, i, -1))} onMoveDown={() => upEntries(moveArr(entries, i, 1))} onDelete={() => { upEntries(entries.filter((_, j) => j !== i)); onActivateEntry(null); }} isFirst={i === 0} isLast={i === entries.length - 1} />
                      )}
                      <Ed7 value={en.title} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Reference Name" className="text-[10px] font-bold text-gray-900 block" />
                      <Ed7 value={en.subtitle || ''} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, subtitle: v } : x))} placeholder="Company / Role" className="text-[9px] text-gray-500 block mt-0.5" />
                    </div>
                    <div className="relative z-10 shrink-0 text-right">
                      <Ed7 value={en.bullets[0] || ''} onChange={v => { const bl = [...en.bullets]; bl[0] = v; upEntries(entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }} placeholder="Phone" className="text-[9px] text-gray-600 block" />
                      <Ed7 value={en.bullets[1] || ''} onChange={v => { const bl = [...en.bullets]; bl[1] = v; upEntries(entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }} placeholder="Email" className="text-[9px] block mt-0.5" style={{ color: 'var(--accent-color)' }} />
                    </div>
                  </div>
                </T2DraggableEntry>
              );
            })}
          </div>
          {!isPreview && isActive && (
            <div className="absolute left-1/2 -translate-x-1/2 top-full -mt-2 z-50 bg-white rounded-full whitespace-nowrap">
              <T2AddBtn onClick={addNew} label="Add Reference" />
            </div>
          )}
        </>
      ) : id.includes('additionalSkills') ? (
        <>
          <div className="mt-2 space-y-4">
            {entries.map((en, i) => {
              const isEntryActive = activeEntry === en.id;
              return (
                <T2DraggableEntry key={en.id} index={i} arrKey="custom" onReorder={(f, t) => upEntries(reorder(entries, f, t))} isActive={isEntryActive} isPreview={isPreview}>
                  <div className={`relative ${!isPreview ? 'group cursor-move' : ''}`} onClick={e => { e.stopPropagation(); if (!isPreview) onActivateEntry(en.id); }}>
                    {!isPreview && <div className={`absolute -inset-1.5 rounded pointer-events-none transition-all z-0 ${isEntryActive ? 'border border-brand-green/40 bg-green-50/20' : 'border border-transparent group-hover:border-gray-100'}`} />}
                    <div className="relative z-10">
                      {isEntryActive && !isPreview && (
                        <T2EntryToolbar onAddEntry={() => upEntries([...entries.slice(0, i + 1), newCustomEntry(), ...entries.slice(i + 1)])} onMoveUp={() => upEntries(moveArr(entries, i, -1))} onMoveDown={() => upEntries(moveArr(entries, i, 1))} onDelete={() => { upEntries(entries.filter((_, j) => j !== i)); onActivateEntry(null); }} isFirst={i === 0} isLast={i === entries.length - 1} />
                      )}
                      <div data-page-breakable>
                        <Ed7 value={en.title} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Category (e.g. Frontend)" className="text-[9px] font-bold text-gray-900 block mb-1.5" />
                        <div className="relative flex flex-wrap gap-1">
                          {en.bullets.map((b, bi) => (
                            <div key={bi} className="relative group/skill flex items-center">
                              <div className="bg-gray-100 px-[5px] py-[2px] rounded-[3px]">
                                <Ed7 value={b} onChange={v => { const bl = [...en.bullets]; bl[bi] = v; upEntries(entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }} placeholder="Skill" className="text-[8px] text-gray-700" />
                              </div>
                              {isEntryActive && !isPreview && en.bullets.length > 1 && (
                                <div className="absolute right-0 top-0 -translate-y-1/2 translate-x-1/2 opacity-0 group-hover/skill:opacity-100 z-10 flex gap-0.5 bg-white border border-gray-200 rounded shadow-sm px-0.5">
                                  <button type="button" onClick={e => { e.stopPropagation(); const bl = en.bullets.filter((_, j) => j !== bi); upEntries(entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }} className="text-gray-400 hover:text-red-400 transition-colors p-0.5"><TrashIcon /></button>
                                </div>
                              )}
                            </div>
                          ))}
                          {isEntryActive && !isPreview && (
                            <button onClick={e => { e.stopPropagation(); upEntries(entries.map((x, j) => j === i ? { ...x, bullets: [...en.bullets, 'New Skill'] } : x)); }} className="absolute left-0 top-full z-20 bg-white border border-gray-200 shadow-sm text-[9px] text-gray-400 hover:text-[var(--accent-color)] transition-colors px-1 py-0.5 rounded">+ add skill</button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </T2DraggableEntry>
              );
            })}
          </div>
          {!isPreview && isActive && (
            <div className="absolute left-1/2 -translate-x-1/2 top-full -mt-2 z-50 bg-white rounded-full whitespace-nowrap">
              <T2AddBtn onClick={addNew} label="Add Category" />
            </div>
          )}
        </>
      ) : (
        <>
          {/* Generic Text/List format (similar to what we just built) */}
          {entries.map((en, i) => {
            const isEntryActive = activeEntry === en.id;
            return (
              <T2DraggableEntry key={en.id} index={i} arrKey="custom" onReorder={(f, t) => upEntries(reorder(entries, f, t))} isActive={isEntryActive} isPreview={isPreview}>
                <div className={`relative mb-3 ${!isPreview ? 'group cursor-move' : ''}`} onClick={e => { e.stopPropagation(); if (!isPreview) onActivateEntry(en.id); }}>
                  {!isPreview && <div className={`absolute -inset-1.5 rounded pointer-events-none transition-all z-0 ${isEntryActive ? 'border border-brand-green/40 bg-green-50/20' : 'border border-transparent group-hover:border-gray-100'}`} />}
                  <div className="relative z-10">
                    {isEntryActive && !isPreview && (
                      <T2EntryToolbar onAddEntry={() => upEntries([...entries.slice(0, i + 1), newCustomEntry(), ...entries.slice(i + 1)])} onMoveUp={() => upEntries(moveArr(entries, i, -1))} onMoveDown={() => upEntries(moveArr(entries, i, 1))} onDelete={() => { upEntries(entries.filter((_, j) => j !== i)); onActivateEntry(null); }} isFirst={i === 0} isLast={i === entries.length - 1} />
                    )}
                    <div data-page-breakable>
                      <div className="flex justify-between items-baseline gap-2" data-page-breakable data-keep-next>
                        {(!fields || fields.title || fields.icon) && (
                          <div className="flex items-center gap-1.5 flex-1 min-w-0">
                            {fields?.icon && <T2IconPickerButton iconKey={en.icon || 'star'} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, icon: v } : x))} isPreview={isPreview} size={11} />}
                            {(!fields || fields.title) && <Ed7 value={en.title} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, title: v } : x))} placeholder="Title" className="text-[11px] font-bold text-gray-900 block flex-1 min-w-0" />}
                          </div>
                        )}
                        {(!fields || fields.date) && en.datePeriod !== undefined && <T2DateField value={en.datePeriod} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, datePeriod: v } : x))} isPreview={isPreview} />}
                      </div>
                      {(!fields) && en.subtitle !== undefined && <Ed7 value={en.subtitle} onChange={v => upEntries(entries.map((x, j) => j === i ? { ...x, subtitle: v } : x))} placeholder="Subtitle" className="text-[10px] font-medium text-gray-800 mb-1 block" />}
                      {(!fields || fields.description) && en.bullets.map((b, bi) => (
                        <div key={bi} data-page-breakable className="relative flex gap-1.5 items-start mt-0.5">
                          <span className="text-[10px] mt-[1px] shrink-0 text-gray-800">•</span>
                          <div className="flex-1 flex items-start gap-1">
                            <Ed7 value={b} onChange={v => { const bl = [...en.bullets]; bl[bi] = v; upEntries(entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }} multiline placeholder="Detail" className="text-[10px] text-gray-700 flex-1 leading-[1.6]" />
                            {isEntryActive && !isPreview && (
                              <div className="absolute left-full top-0 ml-0.5 flex gap-0.5 bg-white rounded shadow-sm">
                                <button type="button" onClick={e => { e.stopPropagation(); const bl = [...en.bullets]; bl.splice(bi + 1, 0, ''); upEntries(entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }} className="text-gray-300 hover:text-[var(--accent-color)] transition-colors p-0.5"><PlusIcon /></button>
                                {en.bullets.length > 1 && (
                                  <button type="button" onClick={e => { e.stopPropagation(); const bl = en.bullets.filter((_, j) => j !== bi); upEntries(entries.map((x, j) => j === i ? { ...x, bullets: bl } : x)); }} className="text-gray-300 hover:text-red-400 transition-colors p-0.5"><TrashIcon /></button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                      {isEntryActive && !isPreview && (!fields || fields.description) && (
                        <button onClick={e => { e.stopPropagation(); upEntries(entries.map((x, j) => j === i ? { ...x, bullets: [...en.bullets, 'New detail'] } : x)); }}
                          className="absolute left-3 top-full z-20 bg-white border border-gray-200 shadow-sm text-[9px] text-gray-400 hover:text-[var(--accent-color)] transition-colors px-1 py-0.5 rounded">+ bullet</button>
                      )}
                    </div>
                  </div>
                </div>
              </T2DraggableEntry>
            );
          })}
          {!isPreview && isActive && (
            <div className="absolute left-1/2 -translate-x-1/2 top-full -mt-2 z-50 bg-white rounded-full whitespace-nowrap">
              <T2AddBtn onClick={addNew} label="Add Entry" />
            </div>
          )}
        </>
      )}
    </T2SectionWrapper>
  );
}
