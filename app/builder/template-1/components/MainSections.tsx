'use client';
import React from 'react';
import { nanoid } from 'nanoid';
import { ExperienceEntry, EducationEntry, CustomSection, CustomSectionEntry } from '../types';
import { EdLight, SectionWrapper, SectionToolbar, EntryToolbar, DraggableEntry, MainSecHead, AddBtn, T1DatePeriodField } from './Primitives';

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
        className={`relative mb-3 ${!isPreview ? 'group cursor-move' : ''}`}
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
        <div className="relative z-10" data-page-breakable>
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
          onActivate={() => onActivateEntry(exp.id)}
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
          onActivate={() => onActivateEntry(edu.id)}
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
      <div data-page-breakable className={`${isPreview ? '' : `border rounded-md min-h-[50px] border-gray-200 bg-gray-50/60`} px-3 py-2 mt-1`}>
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
        <div data-page-breakable className="text-center text-4xl py-4" style={{ fontFamily: '"Dancing Script", cursive', color: accentColor }}>
          <EdLight value={section.entries[0]?.title || 'Your Signature'} onChange={v => onChange({ ...section, entries: [{ id: '1', title: v, bullets: [] }] })} placeholder="Signature" className="block text-center" />
        </div>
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
