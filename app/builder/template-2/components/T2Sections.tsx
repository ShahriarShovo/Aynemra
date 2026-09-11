'use client';
import React from 'react';
import { nanoid } from 'nanoid';
import {
  T2ResumeData, T2ExperienceEntry, T2EducationEntry,
  T2SkillColumn, T2LeadershipEntry, T2ExpBulletSection,
} from '../types';
import {
  Ed7, T2SectionHead, T2SectionToolbar, T2EntryToolbar,
  T2DraggableEntry, T2SectionWrapper, T2DateField, T2AddBtn, PlusIcon, TrashIcon,
} from './T2Primitives';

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
    datePeriod: 'Date period',
    location: 'Location',
    bulletSections: [
      { label: 'Achievements:', bullets: ['Describe your key accomplishments with measurable impact.'] },
      { label: 'Responsibilities:', bullets: ['Outline your core responsibilities in this role.'] },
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
      <T2SectionHead label={label} onChange={onLabelChange} isPreview={isPreview} />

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
              <div className="relative z-10">
              {isEntryActive && !isPreview && (
                <T2EntryToolbar
                  onAddEntry={() => onChange([...entries.slice(0, ei + 1), newExp(), ...entries.slice(ei + 1)])}
                  onMoveUp={() => reorder(ei, ei - 1)} onMoveDown={() => reorder(ei, ei + 1)}
                  onDelete={() => { onChange(entries.filter((_, j) => j !== ei)); onActivateEntry(null); }}
                  isFirst={ei === 0} isLast={ei === entries.length - 1}
                />
              )}

              <div data-page-breakable>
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
                  <div className="flex items-center gap-1 justify-between">
                    <Ed7 value={bs.label} onChange={v => upBulletSection(ei, si, { label: v })} placeholder="Sub-section label"
                      className="text-[10px] font-bold text-black" />
                    {isEntryActive && !isPreview && (
                      <div className="flex gap-1">
                        <button type="button" onClick={e => { e.stopPropagation(); const newSections = [...exp.bulletSections, { label: 'New Sub-section:', bullets: [''] }]; upEntry(ei, { bulletSections: newSections }); }}
                          className="text-[9px] text-gray-400 hover:text-brand-green px-1 py-0.5 rounded hover:bg-green-50 transition-colors">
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
                    <div key={bi} data-page-breakable className="flex gap-1.5 items-start">
                      <span className="text-[10px] mt-px shrink-0">•</span>
                      <div className="flex-1 flex items-start gap-1">
                        <Ed7 value={b} onChange={v => upBullet(ei, si, bi, v)} placeholder="Bullet point" multiline
                          className="text-[10px] text-gray-700 flex-1 leading-relaxed" />
                        {isEntryActive && !isPreview && (
                          <div className="flex shrink-0 gap-0.5 mt-0.5">
                            <button type="button" onClick={e => { e.stopPropagation(); const bullets = [...bs.bullets, '']; upBulletSection(ei, si, { bullets }); }}
                              className="text-gray-300 hover:text-brand-green transition-colors p-0.5"><PlusIcon /></button>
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
  return { id: nanoid(), degree: 'Degree in Field-', school: 'University Name', year: '2024', gpa: 'CGPA: 0.00/4' };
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
      <T2SectionHead label={label} onChange={onLabelChange} isPreview={isPreview} />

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
              <div className="relative w-full z-20">
                <T2EntryToolbar
                  onAddEntry={() => onChange([...entries.slice(0, i + 1), newEdu(), ...entries.slice(i + 1)])}
                  onMoveUp={() => { const a = [...entries]; [a[i], a[i-1]] = [a[i-1], a[i]]; onChange(a); }}
                  onMoveDown={() => { const a = [...entries]; [a[i], a[i+1]] = [a[i+1], a[i]]; onChange(a); }}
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
      <T2SectionHead label={label} onChange={onLabelChange} isPreview={isPreview} />
      <div className="grid grid-cols-3 gap-2">
        {columns.map((col, ci) => (
          <div key={col.id}>
            {col.skills.map((sk, si) => (
              <div key={si} className="flex gap-1 items-start">
                <span className="text-[10px] shrink-0 mt-px">•</span>
                <div className="flex-1 flex items-start gap-1">
                  <Ed7 value={sk} onChange={v => { const s = [...col.skills]; s[si] = v; upCol(ci, s); }}
                    placeholder="Skill" multiline className="text-[10px] text-gray-700 flex-1 leading-relaxed" />
                  {isActive && !isPreview && (
                    <div className="flex shrink-0 gap-0.5 mt-0.5">
                      <button type="button" onClick={e => { e.stopPropagation(); upCol(ci, [...col.skills, '']); }}
                        className="text-gray-300 hover:text-brand-green transition-colors p-0.5"><PlusIcon /></button>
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
      <T2SectionHead label={label} onChange={onLabelChange} isPreview={isPreview} />
      
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 w-full text-[10px] text-gray-700 leading-relaxed">
        {skills.map((sk, i) => (
          <React.Fragment key={i}>
            <div className={`flex items-center gap-1 ${isActive && !isPreview ? 'bg-gray-50/50 hover:bg-gray-100 rounded px-1 -mx-1 transition-colors' : ''}`}>
              <Ed7 value={sk} onChange={v => upSkill(i, v)} placeholder="Skill" />
              {isActive && !isPreview && (
                <div className="flex shrink-0 gap-0 ml-1">
                  <button type="button" onClick={e => { e.stopPropagation(); addSkill(i); }}
                    className="text-gray-300 hover:text-brand-green transition-colors p-0.5"><PlusIcon /></button>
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
  return { id: nanoid(), role: 'Role', description: 'Organization – Description of your contribution.' };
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
      <T2SectionHead label={label} onChange={onLabelChange} isPreview={isPreview} />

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
                  onMoveUp={() => { const a = [...entries]; [a[i], a[i-1]] = [a[i-1], a[i]]; onChange(a); }}
                  onMoveDown={() => { const a = [...entries]; [a[i], a[i+1]] = [a[i+1], a[i]]; onChange(a); }}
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
  content: string;
  onContentChange: (v: string) => void;
}

export function T2CustomSection({ label, content, onLabelChange, onContentChange, isFirst, isLast, isPreview, isActive, onActivate, onMoveSection, onDelete, activeEntry }: CustomSectionProps) {
  return (
    <T2SectionWrapper isActive={isActive} isPreview={isPreview} onClick={onActivate}>
      {isActive && !activeEntry && !isPreview && (
        <T2SectionToolbar
          onMoveUp={() => onMoveSection(-1)} onMoveDown={() => onMoveSection(1)}
          onDelete={onDelete} isFirst={isFirst} isLast={isLast} canDelete={true}
        />
      )}
      <T2SectionHead label={label} onChange={onLabelChange} isPreview={isPreview} />
      <div data-page-breakable>
        <Ed7 value={content} onChange={onContentChange} placeholder="Enter content..." multiline
          className="text-[10px] text-gray-700 leading-relaxed block w-full" />
      </div>
    </T2SectionWrapper>
  );
}
