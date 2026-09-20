'use client';
import React, { useState, useCallback, useRef, useEffect, useLayoutEffect } from 'react';
import { nanoid } from 'nanoid';
import { ResumeData, ExperienceEntry, EducationEntry, AchievementEntry, CertificationEntry, ProjectEntry, SkillGroup, DesignSettings, CustomSection, CustomSectionFields, LanguageEntry, StrengthEntry, IndustryExpertiseEntry, VolunteeringEntry, InterestEntry, CustomSectionEntry } from '../types';
import { Editable, SettingsIcon } from './BuilderUI';
import HeaderSettingsPanel from './HeaderSettingsPanel';
import SectionDivider from './SectionDivider';
import DatePickerModal from './DatePickerModal';
import AddSectionModal from './AddSectionModal';
import { A4_W, A4_H } from '../a4';

const Ic = {
  Camera: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>,
  Plus: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>,
  Trash: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /></svg>,
  Text: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 7 4 4 20 4 20 7" /><line x1="9" y1="20" x2="15" y2="20" /><line x1="12" y1="4" x2="12" y2="20" /></svg>,
  Cal: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
  List: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>,
  ChevDown: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9" /></svg>,
  ChevUp: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="18 15 12 9 6 15" /></svg>,
  Grip: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><circle cx="8" cy="6" r="1.4" /><circle cx="16" cy="6" r="1.4" /><circle cx="8" cy="12" r="1.4" /><circle cx="16" cy="12" r="1.4" /><circle cx="8" cy="18" r="1.4" /><circle cx="16" cy="18" r="1.4" /></svg>,
};

interface ToolbarProps {
  onAdd: () => void;
  onDeleteSection?: () => void;
  onSettings?: () => void;
  onCalendar?: () => void;
  onAddBullet?: () => void;
  showCal?: boolean;
  hasActiveEntry?: boolean;
  extraActions?: React.ReactNode;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
}

const Toolbar = ({ onAdd, onDeleteSection, onSettings, onCalendar, onAddBullet, showCal = true, hasActiveEntry = false, extraActions, onMoveUp, onMoveDown, isFirst, isLast }: ToolbarProps) => (
  <div className="absolute left-1/2 -translate-x-1/2 -top-10 z-40 select-none" onClick={e => e.stopPropagation()}>
    <div className="inline-flex items-center bg-white rounded-full shadow-md border border-gray-200 overflow-hidden">
      <button
        type="button"
        onMouseDown={e => { e.preventDefault(); onAdd(); }}
        className="flex items-center gap-1.5 bg-brand-green hover:bg-brand-green-hover text-white font-bold text-[12px] px-3.5 py-1.5 transition-colors whitespace-nowrap"
      >
        <Ic.Plus /> Entry
      </button>
      {extraActions}
      <div className="w-px h-5 bg-gray-200" />

      {!isFirst && onMoveUp && (
        <button type="button" title="Move section up" onMouseDown={e => { e.preventDefault(); onMoveUp(); }} className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 transition-colors flex items-center justify-center">
          <Ic.ChevUp />
        </button>
      )}
      {!isLast && onMoveDown && (
        <button type="button" title="Move section down" onMouseDown={e => { e.preventDefault(); onMoveDown(); }} className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 transition-colors flex items-center justify-center">
          <Ic.ChevDown />
        </button>
      )}

      <button
        type="button"
        title="Bold selected text"
        onMouseDown={e => { e.preventDefault(); document.execCommand('bold'); }}
        className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors"
      >
        <Ic.Text />
      </button>

      {showCal && (
        <button
          type="button"
          title="Pick date range"
          onMouseDown={e => { e.preventDefault(); onCalendar?.(); }}
          className="px-2.5 py-1.5 hover:bg-green-50 text-brand-green transition-colors"
        >
          <Ic.Cal />
        </button>
      )}

      <button
        type="button"
        title={hasActiveEntry ? 'Add bullet point' : 'Select an entry first'}
        onMouseDown={e => { e.preventDefault(); if (hasActiveEntry) onAddBullet?.(); }}
        className={`px-2.5 py-1.5 transition-colors ${hasActiveEntry ? 'text-gray-600 hover:bg-gray-50' : 'text-gray-300 cursor-default'
          }`}
      >
        <Ic.List />
      </button>

      {onDeleteSection && (
        <button
          type="button"
          title="Delete Section"
          onMouseDown={e => { e.preventDefault(); onDeleteSection(); }}
          className="px-2.5 py-1.5 transition-colors text-gray-500 hover:bg-red-50 hover:text-red-500 flex items-center justify-center"
        >
          <Ic.Trash />
        </button>
      )}

      <button
        type="button"
        title="Section settings"
        onMouseDown={e => { e.preventDefault(); onSettings?.(); }}
        className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-700 transition-colors"
      >
        <SettingsIcon />
      </button>
    </div>
  </div>
);

const SecHead = ({ label, onChange }: { label: string; onChange: (v: string) => void }) => (
  <div className="mb-2" data-page-breakable data-keep-with-next>
    <div className="text-center">
      <Editable value={label} onChange={onChange} className="text-[11px] font-bold text-gray-700 tracking-widest uppercase" />
    </div>
    <div className="border-b border-gray-400" />
  </div>
);

type EntryProps = {
  id: string;
  index?: number;
  active: string | null;
  onActivate: (id: string) => void;
  children: React.ReactNode;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  onDelete?: () => void;
  canDelete?: boolean;
  onDateOpen?: () => void;
  onTextDecorate?: (cmd: string) => void;
  onSettings?: () => void;
  arrKey?: string;
  onReorder?: (fromIndex: number, toIndex: number) => void;
  isPreviewMode?: boolean;
  onAddEntry?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
};

const Entry = ({ id, index, active, onActivate, children, onMoveUp, onMoveDown, onDelete, canDelete = true, onDateOpen, onTextDecorate, onSettings, arrKey, onReorder, isPreviewMode, onAddEntry, isFirst, isLast }: EntryProps) => {
  const visible = !isPreviewMode && active === id;
  const isDraggable = index !== undefined && arrKey !== undefined && onReorder !== undefined;

  const handleDragStart = (e: React.DragEvent) => {
    if (isDraggable) {
      e.dataTransfer.setData('application/json', JSON.stringify({ index, arrKey }));
      e.dataTransfer.effectAllowed = 'move';
      setTimeout(() => { (e.target as HTMLElement).style.opacity = '0.5'; }, 0);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    if (isDraggable) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    if (isDraggable) {
      e.preventDefault();
      const dataStr = e.dataTransfer.getData('application/json');
      if (dataStr) {
        try {
          const payload = JSON.parse(dataStr);
          if (payload.arrKey === arrKey && payload.index !== index) {
            onReorder(payload.index, index!);
          }
        } catch (err) { }
      }
      (e.currentTarget as HTMLElement).style.opacity = '1';
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    if (isDraggable) (e.target as HTMLElement).style.opacity = '1';
  };

  return (
    <div
      onClick={e => { if (!isPreviewMode) { e.stopPropagation(); onActivate(id); } }}
      data-entry-id={id}
      draggable={isDraggable}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      onDragEnd={handleDragEnd}
      data-page-breakable
      className={`relative mb-2 ${!isPreviewMode ? 'group cursor-move' : ''}`}
    >
      {!isPreviewMode && (
        <div className={`absolute -inset-1.5 rounded border pointer-events-none transition-all z-0 ${active === id ? 'border-brand-green/60 bg-green-50/30' : 'border-transparent group-hover:border-gray-200 group-hover:bg-gray-50/40'}`} />
      )}
      {/* Floating entry controls (up/down/delete etc) - visible only when entry is active (clicked) */}
      {visible && (
        <div className={`absolute -top-10 left-1/2 -translate-x-1/2 z-30 transition-opacity ${visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
          <div className="pointer-events-auto inline-flex items-center bg-white rounded-full shadow-md border border-gray-200 overflow-hidden h-8">
            {onAddEntry && (
              <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onAddEntry(); }} className="flex items-center gap-1.5 h-full bg-brand-green hover:bg-brand-green-hover text-white font-bold text-[12px] px-3.5 transition-colors whitespace-nowrap">
                <Ic.Plus /> Entry
              </button>
            )}
            {!isFirst && onMoveUp && (
              <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onMoveUp?.(); }} title="Move up" className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors h-full flex items-center justify-center">
                <Ic.ChevUp />
              </button>
            )}
            {!isLast && onMoveDown && (
              <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onMoveDown?.(); }} title="Move down" className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors h-full flex items-center justify-center">
                <Ic.ChevDown />
              </button>
            )}
            <div className="w-px h-5 bg-gray-200 mx-1" />
            <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onTextDecorate?.('bold'); }} title="Bold" className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors h-full flex items-center justify-center">
              <Ic.Text />
            </button>
            {onDateOpen && (
              <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onDateOpen(); }} title="Date period" className="px-2.5 py-1.5 hover:bg-green-50 text-brand-green transition-colors h-full flex items-center justify-center">
                <Ic.Cal />
              </button>
            )}
            {canDelete && (
              <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onDelete?.(); }} title="Delete" className="px-2.5 py-1.5 transition-colors text-gray-500 hover:bg-red-50 hover:text-red-500 h-full flex items-center justify-center">
                <Ic.Trash />
              </button>
            )}
            <button type="button" onMouseDown={e => { e.preventDefault(); e.stopPropagation(); onSettings?.(); }} title="Settings" className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-700 transition-colors h-full flex items-center justify-center">
              <SettingsIcon />
            </button>
          </div>
        </div>
      )}

      {children}
    </div>
  );
};

const DatePeriodField = ({
  value,
  onChange,
  pickerOpen,
  onOpenPicker,
  onClosePicker,
  onConfirm,
}: {
  value: string;
  onChange: (v: string) => void;
  pickerOpen: boolean;
  onOpenPicker: () => void;
  onClosePicker: () => void;
  onConfirm: (v: string) => void;
}) => (
  <div className="relative shrink-0">
    {/* Removed stopPropagation so clicking date activates the entry */}
    <div
      className="group/date flex items-center justify-end cursor-pointer"
      onClick={onOpenPicker}
    >
      <Editable
        value={value}
        onChange={onChange}
        placeholder="Date period"
        showFocusLine
        className="text-[10px] text-gray-500 shrink-0 text-right"
      />
    </div>

    {pickerOpen && (
      <DatePickerModal
        align="right"
        initialValue={value}
        onConfirm={v => {
          onConfirm(v);
          onClosePicker();
        }}
        onClose={onClosePicker}
      />
    )}
  </div>
);
interface Props { data: ResumeData; sectionOrder: string[]; activeSection: string | null; onSectionClick: (id: string) => void; onChange: (d: ResumeData) => void; onSectionsChange: (s: string[]) => void; isAtsMode?: boolean; isPreviewMode?: boolean; designSettings?: DesignSettings; hideBranding?: boolean; }

export default function ResumeCanvas({ data, sectionOrder, activeSection, onSectionClick, onChange, onSectionsChange, isAtsMode = true, isPreviewMode = false, designSettings, hideBranding = false }: Props) {
  const [showHdrSettings, setShowHdrSettings] = useState(false);
  const [activeEntry, setActiveEntry] = useState<string | null>(null);
  const [labels, setLabels] = useState<Record<string, string>>({ summary: 'Summary', experience: 'Experience', education: 'Education', keyAchievements: 'Key Achievements', skills: 'Skills', certification: 'Certification', projects: 'Projects' });
  const [datePickerId, setDatePickerId] = useState<string | null>(null);

  const [hoveredSection, setHoveredSection] = useState<string | null>(null);
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [insertIndex, setInsertIndex] = useState<number | null>(null);


  const handleOpenAddSectionModal = (index: number) => {
    setInsertIndex(index);
    setSectionModalOpen(true);
  };

  const handleAddSectionFromModal = (type: string, title: string) => {
    let id = type;
    if (type === 'custom' || sectionOrder.includes(type)) {
      id = `custom-${nanoid(6)}`;
    }

    const idx = insertIndex !== null ? insertIndex : sectionOrder.length;

    const nextOrder = [...sectionOrder];
    nextOrder.splice(idx, 0, id);
    onSectionsChange(nextOrder);
    setLabels(p => ({ ...p, [id]: title }));

    if (type === 'languages' && (!data.languages || data.languages.length === 0)) {
      up({ languages: [{ id: nanoid(), name: 'Language', level: 5, label: 'Proficient' }] });
    } else if (type === 'strengths' && (!data.strengths || data.strengths.length === 0)) {
      up({ strengths: [{ id: nanoid(), label: 'Strength', description: 'Description' }] });
    } else if (type === 'industryExpertise' && (!data.industryExpertise || data.industryExpertise.length === 0)) {
      up({ industryExpertise: [{ id: nanoid(), label: '', level: 0.5 }] });
    } else if (type === 'volunteering' && (!data.volunteering || data.volunteering.length === 0)) {
      up({ volunteering: [{ id: nanoid(), organization: 'Organization', title: 'Role', datePeriod: 'Date', description: 'Description' }] });
    } else if (type === 'interests' && (!data.interests || data.interests.length === 0)) {
      up({ interests: [{ id: nanoid(), icon: '♥', text: 'Interest details' }] });
    } else if (type === 'myTime' && (!data.myTime || data.myTime.length === 0)) {
      up({ myTime: Array.from({ length: 6 }).map(() => ({ id: nanoid(), label: 'Activity / Initiative' })) });
    }

    setSectionModalOpen(false);
    setInsertIndex(null);
  };

  const handleAddCustomSectionFromModal = (fields: CustomSectionFields) => {
    const id = `custom-${nanoid(6)}`;
    const newSection: CustomSection = {
      id,
      label: 'Custom Title',
      fields,
      entries: [{
        id: nanoid(),
        title: 'Custom Title',
        datePeriod: fields.date ? 'Date period' : undefined,
        icon: fields.icon ? '◈' : undefined,
        bullets: fields.description ? ['Custom Description'] : [],
      }],
    };

    const idx = insertIndex !== null ? insertIndex : sectionOrder.length;
    const nextOrder = [...sectionOrder];
    nextOrder.splice(idx, 0, id);

    onChange({
      ...data,
      customSections: [...(data.customSections || []), newSection],
    });
    onSectionsChange(nextOrder);
    setLabels(p => ({ ...p, [id]: 'Custom Title' }));

    setSectionModalOpen(false);
    setInsertIndex(null);
  };
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [skillsRearrangeMode, setSkillsRearrangeMode] = useState(false);
  const dragSkillRef = useRef<{ type: 'group' | 'skill'; groupId?: string; index: number } | null>(null);

  const REQUIRED_SECTION_IDS = new Set(['header', 'summary', 'experience', 'education', 'keyAchievements', 'skills', 'certification', 'projects']);

  const up = useCallback((p: Partial<ResumeData>) => onChange({ ...data, ...p }), [data, onChange]);
  const upH = (p: Partial<ResumeData['header']>) => up({ header: { ...data.header, ...p } });
  const upHS = (k: keyof ResumeData['headerSettings'], v: boolean) => up({ headerSettings: { ...data.headerSettings, [k]: v } });
  const setLabel = (id: string, v: string) => setLabels(p => ({ ...p, [id]: v }));

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      upH({ photoUrl: typeof reader.result === 'string' ? reader.result : null });
    };
    reader.readAsDataURL(file);

    if (event.target) {
      event.target.value = '';
    }
  };

  const openDatePicker = (id: string) => setDatePickerId(prev => prev === id ? null : id);
  const closeDatePicker = () => setDatePickerId(null);

  const [sectionToolbarOpen, setSectionToolbarOpen] = useState<string | null>(null);
  const [sectionSettingsOpen, setSectionSettingsOpen] = useState<Record<string, boolean>>({});

  const clickSection = (id: string) => {
    onSectionClick(id);
    setSectionToolbarOpen(id);
    if (activeSection !== id) setActiveEntry(null);
  };

  const closeSectionSettings = (id: string) => setSectionSettingsOpen(prev => ({ ...prev, [id]: false }));

  const renderSectionTitleToolbar = (sectionId: string, index: number) => {
    const isRequired = REQUIRED_SECTION_IDS.has(sectionId);
    return (
      <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-40 pointer-events-auto">
        <div className="inline-flex items-center gap-2 bg-white rounded-full border border-gray-200 shadow px-3 py-1">
          <button onClick={(e) => { e.stopPropagation(); addEntryForSection(sectionId); }} className="text-[13px] font-semibold text-brand-green hover:bg-brand-green/10 transition-colors rounded-full px-2">+ Entry</button>
          {!isRequired && (
            <button onClick={(e) => { e.stopPropagation(); removeSection(sectionId); }} title="Delete section" className="text-[13px] text-red-500 px-2">🗑</button>
          )}
          <div className="h-6 w-px bg-gray-200" />
          <button onClick={(e) => { e.stopPropagation(); moveSection(sectionId, -1); }} title="Move up" className="px-2">↑</button>
          <button onClick={(e) => { e.stopPropagation(); moveSection(sectionId, 1); }} title="Move down" className="px-2">↓</button>
          <div className="h-6 w-px bg-gray-200" />
          <button onClick={(e) => { e.stopPropagation(); setSectionSettingsOpen(prev => ({ ...prev, [sectionId]: !prev[sectionId] })); }} title="Settings" className="px-2">⚙</button>
        </div>
        {sectionSettingsOpen[sectionId] && (
          <div className="mt-2 w-64 bg-white rounded-lg border border-gray-100 shadow-lg p-3 text-sm">
            <div className="flex items-center justify-between">
              <div className="text-gray-700 font-semibold">Section settings</div>
              <button onClick={(e) => { e.stopPropagation(); closeSectionSettings(sectionId); }} className="text-gray-400">Close</button>
            </div>
            <div className="mt-2">
              <label className="flex items-center justify-between text-sm"><span>Lock section</span><input type="checkbox" checked={!!(labels[sectionId] && REQUIRED_SECTION_IDS.has(sectionId))} readOnly className="ml-2" /></label>
            </div>
          </div>
        )}
      </div>
    );
  };

  const secCls = (id: string) => `sec-wrapper rounded-lg border border-transparent transition-all duration-200 ${!isPreviewMode && activeSection === id ? 'active-section-style border-brand-green/30 bg-green-50/10' : (!isPreviewMode ? 'hover:border-gray-200' : '')} ${isAtsMode ? 'px-1' : ''}`;

  const expUp = (i: number, p: Partial<ExperienceEntry>) => up({ experience: data.experience.map((e, j) => j === i ? { ...e, ...p } : e) });
  const eduUp = (i: number, p: Partial<EducationEntry>) => up({ education: data.education.map((e, j) => j === i ? { ...e, ...p } : e) });
  const achUp = (i: number, p: Partial<AchievementEntry>) => up({ keyAchievements: data.keyAchievements.map((a, j) => j === i ? { ...a, ...p } : a) });
  const certUp = (i: number, p: Partial<CertificationEntry>) => up({ certification: data.certification.map((c, j) => j === i ? { ...c, ...p } : c) });
  const projUp = (i: number, p: Partial<ProjectEntry>) => up({ projects: data.projects.map((p2, j) => j === i ? { ...p2, ...p } : p2) });

  const skillGroups = data.skillGroups ?? [];
  const skillsAreGrouped = skillGroups.length > 0;

  const syncSkillGroups = (groups: SkillGroup[]) => {
    up({ skillGroups: groups, skills: groups.flatMap(g => g.skills) });
  };

  const addSkillEntry = (targetGroupId?: string) => {
    if (skillsAreGrouped) {
      const groups = [...skillGroups];
      let idx = groups.length - 1;

      if (targetGroupId) {
        idx = groups.findIndex(g => g.id === targetGroupId);
      } else if (activeEntry) {
        let activeGroupId: string | null = null;
        if (activeEntry.startsWith('grp-')) {
          activeGroupId = activeEntry.replace('grp-', '');
        } else if (activeEntry.startsWith('sk-grp-')) {
          activeGroupId = activeEntry.split('-')[2];
        }

        if (activeGroupId) {
          const foundIdx = groups.findIndex(g => g.id === activeGroupId);
          if (foundIdx >= 0) idx = foundIdx;
        }
      }

      if (idx >= 0 && idx < groups.length) {
        groups[idx] = { ...groups[idx], skills: [...groups[idx].skills, 'New Skill'] };
        syncSkillGroups(groups);
      }
      return;
    }
    up({ skills: [...data.skills, 'New Skill'] });
  };

  const addSkillGroup = () => {
    if (!skillsAreGrouped) {
      const current = data.skills.length > 0 ? data.skills : ['New Skill'];
      syncSkillGroups([{ id: nanoid(), label: 'Group Title', skills: current }]);
      return;
    }
    syncSkillGroups([...skillGroups, { id: nanoid(), label: 'Group Title', skills: ['New Skill'] }]);
  };

  const updateSkillGroup = (groupId: string, patch: Partial<SkillGroup>) => {
    syncSkillGroups(skillGroups.map(g => g.id === groupId ? { ...g, ...patch } : g));
  };

  const updateGroupedSkill = (groupId: string, skillIndex: number, value: string) => {
    syncSkillGroups(skillGroups.map(g => {
      if (g.id !== groupId) return g;
      const skills = [...g.skills];
      skills[skillIndex] = value;
      return { ...g, skills };
    }));
  };

  const deleteGroupedSkill = (groupId: string, skillIndex: number) => {
    syncSkillGroups(skillGroups.flatMap(g => {
      if (g.id !== groupId) return [g];
      const skills = g.skills.filter((_, i) => i !== skillIndex);
      if (skills.length === 0) return [];
      return [{ ...g, skills }];
    }));
  };

  const reorderSkillGroups = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    const next = [...skillGroups];
    const [item] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, item);
    syncSkillGroups(next);
  };

  const reorderFlatSkill = (fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
    const next = [...data.skills];
    const [item] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, item);
    up({ skills: next });
  };

  const reorderSkillInGroup = (groupId: string, fromIndex: number, toIndex: number) => {
    if (fromIndex === toIndex) return;
    syncSkillGroups(skillGroups.map(g => {
      if (g.id !== groupId) return g;
      const skills = [...g.skills];
      const [item] = skills.splice(fromIndex, 1);
      skills.splice(toIndex, 0, item);
      return { ...g, skills };
    }));
  };

  const delEntry = (arr: string, id: string) => up({
    [arr]: (data[arr as keyof ResumeData] as { id: string }[]).filter(e => e.id !== id),
  } as Partial<ResumeData>);

  const deleteActive = (arr: string) => {
    if (activeEntry) delEntry(arr, activeEntry);
  };

  // Move an entry within its array by index (does not cross sections)
  const moveEntryByIndex = (arrKey: keyof ResumeData, fromIndex: number, direction: -1 | 1) => {
    const arr = data[arrKey] as any[];
    if (!arr || fromIndex < 0 || fromIndex >= arr.length) return;
    const toIndex = fromIndex + direction;
    if (toIndex < 0 || toIndex >= arr.length) return;
    const next = [...arr];
    const [item] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, item);
    up({ [arrKey]: next } as Partial<ResumeData>);
  };

  const reorderEntryByIndex = (arrKey: keyof ResumeData, fromIndex: number, toIndex: number) => {
    const arr = data[arrKey] as any[];
    if (!arr || fromIndex < 0 || fromIndex >= arr.length || toIndex < 0 || toIndex >= arr.length) return;
    if (fromIndex === toIndex) return;
    const next = [...arr];
    const [item] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, item);
    up({ [arrKey]: next } as Partial<ResumeData>);
  };

  const deleteEntryByIndex = (arrKey: keyof ResumeData, index: number) => {
    const arr = data[arrKey] as any[];
    if (!arr || index < 0 || index >= arr.length) return;
    const next = arr.filter((_, i) => i !== index);
    up({ [arrKey]: next } as Partial<ResumeData>);
  };

  // Focus the editable inside an entry and apply a command (like bold)
  const applyTextCommandToEntry = (entryId: string, cmd: string) => {
    const node = document.querySelector(`[data-entry-id="${entryId}"] [contenteditable]`) as HTMLElement | null;
    if (!node) return;
    node.focus();
    try {
      document.execCommand(cmd);
    } catch (e) {
      // no-op if unsupported
    }
  };

  const renderHeader = () => {
    const metadata: { key: string; value: string; visible: boolean }[] = [
      { key: 'phone', value: data.header.phone, visible: !!data.headerSettings.phone },
      { key: 'email', value: data.header.email, visible: !!data.headerSettings.email },
      { key: 'linkedin', value: data.header.linkedin, visible: !!data.headerSettings.link },
      { key: 'extraLink', value: data.header.extraLink, visible: !!data.headerSettings.extraLink },
      { key: 'location', value: data.header.location, visible: !!data.headerSettings.location },
      { key: 'extraField', value: data.header.extraField, visible: !!data.headerSettings.extraField },
      { key: 'dateOfBirth', value: data.header.dateOfBirth, visible: !!data.headerSettings.dateOfBirth },
      { key: 'nationality', value: data.header.nationality, visible: !!data.headerSettings.nationality },
    ].filter(item => item.visible && item.value.trim().length > 0);

    return (
      <div className={`relative pb-4 mb-3 border-b-2 border-gray-300 ${secCls('header')}`} onClick={() => clickSection('header')}>
        {activeSection === 'header' && (
          <div className="absolute -top-9 left-1/2 z-20 flex -translate-x-1/2 gap-2" onClick={e => e.stopPropagation()}>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handlePhotoUpload}
            />
            <button type="button" onClick={() => photoInputRef.current?.click()} className="w-8 h-8 bg-white border border-gray-200 rounded-full shadow flex items-center justify-center text-gray-500 hover:text-gray-700"><Ic.Camera /></button>
            <button type="button" onMouseDown={e => { e.preventDefault(); setShowHdrSettings(v => !v); }} className="w-8 h-8 bg-white border border-gray-200 rounded-full shadow flex items-center justify-center text-brand-green hover:text-green-700"><SettingsIcon /></button>
            {showHdrSettings && <HeaderSettingsPanel settings={data.headerSettings} onChange={upHS} onClose={() => setShowHdrSettings(false)} />}
          </div>
        )}

        <div className="pt-2">
          <div className="flex items-center justify-center gap-4">
            {data.headerSettings.photo && (
              <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-gray-100 shadow-sm">
                {data.header.photoUrl ? (
                  <img src={data.header.photoUrl} alt="Profile" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-green/20 to-brand-purple/10 text-[18px] font-bold text-brand-charcoal uppercase">
                    {data.header.name ? data.header.name.trim().slice(0, 2) : 'NA'}
                  </div>
                )}
              </div>
            )}
            <div className="text-center">
              <Editable value={data.header.name} onChange={v => upH({ name: v })} placeholder="YOUR NAME" className={`block text-[22px] font-bold text-gray-800 ${data.headerSettings.uppercaseName ? 'uppercase tracking-widest' : ''}`} />
              {data.headerSettings.title && <Editable value={data.header.role} onChange={v => upH({ role: v })} placeholder="The role you are applying for?" className="block text-[11px] text-brand-green mt-0.5" />}
            </div>
          </div>

          {metadata.length > 0 && (
            <div className="mt-2 flex justify-center items-center gap-2 flex-wrap text-center">
              {metadata.map((item, index) => (
                <React.Fragment key={item.key}>
                  {index > 0 && <span className="text-gray-400 text-[10px]">·</span>}
                  <Editable
                    value={item.value}
                    onChange={v => {
                      const patch = { [item.key]: v } as Partial<ResumeData['header']>;
                      upH(patch);
                    }}
                    className="text-[10px] text-gray-500"
                  />
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderSummary = () => {
    return (
      <div className={secCls('summary')} onClick={() => clickSection('summary')}>
        <SecHead data-page-breakable label={labels.summary} onChange={v => setLabel('summary', v)} />
        {activeSection === 'summary' && !isPreviewMode && <Toolbar onAdd={() => { }} onSettings={() => { }} showCal={false} onMoveUp={() => moveSection('summary', -1)} onMoveDown={() => moveSection('summary', 1)} isFirst={sectionOrder.indexOf('summary') === 0} isLast={sectionOrder.indexOf('summary') === sectionOrder.length - 1} />}

        <div data-page-breakable className={`${isPreviewMode ? "" : `border rounded-md min-h-[50px] ${isAtsMode ? 'border-gray-200 bg-gray-50/60' : 'border-brand-green/40 bg-white'}`} px-3 py-2 mt-1`}>
          {isPreviewMode ? (
            <div className="block text-[10px] text-gray-600 leading-relaxed w-full whitespace-pre-wrap">
              {data.summary}
            </div>
          ) : (
            <Editable
              value={data.summary}
              onChange={v => up({ summary: v })}
              multiline
              placeholder="Write a concise professional summary tailored to the job you're applying for..."
              className="block text-[10px] text-gray-600 leading-relaxed w-full min-h-[40px]"
            />
          )}
        </div>
      </div>
    );
  };

  const renderExperience = () => (
    <div className={secCls('experience')} onClick={() => clickSection('experience')}>
      <SecHead label={labels.experience} onChange={v => setLabel('experience', v)} />
      {activeSection === 'experience' && (
        <Toolbar
          onAdd={() => up({ experience: [...data.experience, { id: nanoid(), company: 'Company Name', title: 'Title', location: 'Location', datePeriod: 'Date period', bullets: ['Highlight your accomplishments, using numbers if possible.'] }] })}
          onAddBullet={() => {
            const i = data.experience.findIndex(e => e.id === activeEntry);
            if (i >= 0) {
              const bl = [...data.experience[i].bullets, 'New bullet point'];
              expUp(i, { bullets: bl });
            }
          }}
          onSettings={() => { }}
          hasActiveEntry={!!activeEntry}
          showCal={false}
          onMoveUp={() => moveSection('experience', -1)}
          onMoveDown={() => moveSection('experience', 1)}
          isFirst={sectionOrder.indexOf('experience') === 0}
          isLast={sectionOrder.indexOf('experience') === sectionOrder.length - 1}
        />
      )}
      {data.experience.map((exp, i) => (
        <Entry
          key={exp.id}
          id={exp.id}
          index={i}
          active={activeEntry}
          onActivate={setActiveEntry}
          onMoveUp={() => moveEntryByIndex('experience', i, -1)}
          onMoveDown={() => moveEntryByIndex('experience', i, 1)}
          onDelete={() => deleteEntryByIndex('experience', i)}
          canDelete={true}
          arrKey="experience"
          onReorder={(from, to) => reorderEntryByIndex('experience', from, to)}
          isPreviewMode={isPreviewMode}
          isFirst={i === 0}
          isLast={i === data.experience.length - 1}
          onAddEntry={() => up({ experience: [...data.experience, { id: nanoid(), company: 'Company Name', title: 'Title', location: 'Location', datePeriod: 'Date period', bullets: ['Highlight your accomplishments, using numbers if possible.'] }] })}
        >
          <div>
            <div className="flex justify-between items-baseline gap-2">
              <Editable value={exp.company} onChange={v => expUp(i, { company: v })} placeholder="Company Name" showFocusLine className="text-[11px] font-bold text-brand-green flex-1 min-w-0" />
              <Editable value={exp.location} onChange={v => expUp(i, { location: v })} placeholder="Location" showFocusLine className="text-[10px] text-gray-500 shrink-0 text-right" />
            </div>
            <div className="flex justify-between items-baseline gap-2">
              <Editable value={exp.title} onChange={v => expUp(i, { title: v })} placeholder="Title" showFocusLine className="text-[10px] text-gray-800 font-semibold flex-1 min-w-0" />
              <DatePeriodField
                value={exp.datePeriod}
                onChange={v => expUp(i, { datePeriod: v })}
                pickerOpen={datePickerId === exp.id}
                onOpenPicker={() => openDatePicker(exp.id)}
                onClosePicker={closeDatePicker}
                onConfirm={v => expUp(i, { datePeriod: v })}
              />
            </div>
          </div>
          {exp.bullets.map((b, bi) => (
            <div key={bi} className="flex gap-1 mt-0.5 items-start">
              <span className="text-[10px] text-gray-500 shrink-0 mt-px">•</span>
              <Editable
                value={b}
                onChange={v => {
                  const bl = [...exp.bullets];
                  bl[bi] = v;
                  expUp(i, { bullets: bl });
                }}
                multiline
                placeholder="Highlight your accomplishments, using numbers if possible."
                className="text-[10px] text-gray-600 flex-1 leading-relaxed"
              />
            </div>
          ))}
        </Entry>
      ))}
    </div>
  );

  const renderEducation = () => (
    <div className={secCls('education')} onClick={() => clickSection('education')}>
      <SecHead label={labels.education} onChange={v => setLabel('education', v)} />
      {activeSection === 'education' && (
        <Toolbar
          onAdd={() => up({ education: [...data.education, { id: nanoid(), school: 'School or University', degree: 'Degree and Field of Study', location: 'Location', datePeriod: 'Date period' }] })}
          onSettings={() => { }}
          hasActiveEntry={!!activeEntry}
          showCal={false}
          onMoveUp={() => moveSection('education', -1)}
          onMoveDown={() => moveSection('education', 1)}
          isFirst={sectionOrder.indexOf('education') === 0}
          isLast={sectionOrder.indexOf('education') === sectionOrder.length - 1}
        />
      )}
      {data.education.map((edu, i) => (
        <Entry
          key={edu.id}
          id={edu.id}
          index={i}
          active={activeEntry}
          onActivate={setActiveEntry}
          onMoveUp={() => moveEntryByIndex('education', i, -1)}
          onMoveDown={() => moveEntryByIndex('education', i, 1)}
          onDelete={() => deleteEntryByIndex('education', i)}
          canDelete={true}
          arrKey="education"
          onReorder={(from, to) => reorderEntryByIndex('education', from, to)}
          isPreviewMode={isPreviewMode}
          isFirst={i === 0}
          isLast={i === data.education.length - 1}
          onAddEntry={() => up({ education: [...data.education, { id: nanoid(), school: 'School or University', degree: 'Degree and Field of Study', location: 'Location', datePeriod: 'Date period' }] })}
        >
          <div>
            <div className="flex justify-between items-baseline gap-2">
              <Editable value={edu.school} onChange={v => eduUp(i, { school: v })} placeholder="School or University" showFocusLine className="text-[11px] text-brand-green flex-1 min-w-0" />
              <Editable value={edu.location} onChange={v => eduUp(i, { location: v })} placeholder="Location" showFocusLine className="text-[10px] text-gray-500 shrink-0 text-right" />
            </div>
            <div className="flex justify-between items-baseline gap-2">
              <Editable value={edu.degree} onChange={v => eduUp(i, { degree: v })} placeholder="Degree and Field of Study" showFocusLine className="text-[10px] text-gray-700 font-semibold flex-1 min-w-0" />
              <DatePeriodField
                value={edu.datePeriod}
                onChange={v => eduUp(i, { datePeriod: v })}
                pickerOpen={datePickerId === edu.id}
                onOpenPicker={() => openDatePicker(edu.id)}
                onClosePicker={closeDatePicker}
                onConfirm={v => eduUp(i, { datePeriod: v })}
              />
            </div>
          </div>
        </Entry>
      ))}
    </div>
  );

  const renderKeyAchievements = () => (
    <div className={secCls('keyAchievements')} onClick={() => clickSection('keyAchievements')}>
      <SecHead label={labels.keyAchievements} onChange={v => setLabel('keyAchievements', v)} />
      {activeSection === 'keyAchievements' && <Toolbar onAdd={() => up({ keyAchievements: [...data.keyAchievements, { id: nanoid(), title: 'Your Achievement', description: 'Describe what you did and the impact it had.' }] })} onSettings={() => { }} showCal={false} onMoveUp={() => moveSection('keyAchievements', -1)} onMoveDown={() => moveSection('keyAchievements', 1)} isFirst={sectionOrder.indexOf('keyAchievements') === 0} isLast={sectionOrder.indexOf('keyAchievements') === sectionOrder.length - 1} />}
      <div className="grid grid-cols-3 gap-2">
        {data.keyAchievements.map((a, i) => (
          <Entry
            key={a.id}
            id={a.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveEntryByIndex('keyAchievements', i, -1)}
            onMoveDown={() => moveEntryByIndex('keyAchievements', i, 1)}
            onDelete={() => deleteEntryByIndex('keyAchievements', i)}
            canDelete={true}
            arrKey="keyAchievements"
            onReorder={(from, to) => reorderEntryByIndex('keyAchievements', from, to)}
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === data.keyAchievements.length - 1}
            onAddEntry={() => up({ keyAchievements: [...data.keyAchievements, { id: nanoid(), title: 'Your Achievement', description: 'Describe what you did and the impact it had.' }] })}
          >
            <div>
              <Editable value={a.title} onChange={v => achUp(i, { title: v })} placeholder="Your Achievement" className="text-[10px] font-bold text-gray-700 block" />
              <Editable value={a.description} onChange={v => achUp(i, { description: v })} multiline placeholder="Describe the impact." className="text-[9px] text-gray-600 block leading-relaxed mt-0.5" />
            </div>
          </Entry>
        ))}
      </div>
    </div>
  );

  const handleDragStart = (e: React.DragEvent, type: 'group' | 'skill', index: number, groupId?: string) => {
    dragSkillRef.current = { type, index, groupId };
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => { (e.target as HTMLElement).style.opacity = '0.5'; }, 0);
  };
  const handleDragEnd = (e: React.DragEvent) => {
    (e.target as HTMLElement).style.opacity = '1';
    dragSkillRef.current = null;
  };
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };
  const handleDrop = (e: React.DragEvent, dropType: 'group' | 'skill', dropIndex: number, dropGroupId?: string) => {
    e.preventDefault();
    const dragItem = dragSkillRef.current;
    if (!dragItem) return;
    if (dragItem.type === 'group' && dropType === 'group') {
      reorderSkillGroups(dragItem.index, dropIndex);
    } else if (dragItem.type === 'skill' && dropType === 'skill') {
      if (dragItem.groupId && dropGroupId && dragItem.groupId === dropGroupId) {
        reorderSkillInGroup(dragItem.groupId, dragItem.index, dropIndex);
      } else if (!dragItem.groupId && !dropGroupId) {
        reorderFlatSkill(dragItem.index, dropIndex);
      }
    }
    dragSkillRef.current = null;
  };

  const handleDeleteSkillItem = () => {
    if (!activeEntry) return;
    if (activeEntry.startsWith('sk-flat-')) {
      const idx = parseInt(activeEntry.replace('sk-flat-', ''));
      if (!isNaN(idx)) up({ skills: data.skills.filter((_, i) => i !== idx) });
    } else if (activeEntry.startsWith('grp-')) {
      const groupId = activeEntry.replace('grp-', '');
      syncSkillGroups(skillGroups.filter(g => g.id !== groupId));
    } else if (activeEntry.startsWith('sk-grp-')) {
      const parts = activeEntry.replace('sk-grp-', '').split('-');
      const groupId = parts[0];
      const idx = parseInt(parts[1]);
      if (groupId && !isNaN(idx)) deleteGroupedSkill(groupId, idx);
    }
  };

  const renderSkills = () => (
    <div className={secCls('skills')} onClick={() => clickSection('skills')}>
      <SecHead label={labels.skills} onChange={v => setLabel('skills', v)} />
      {activeSection === 'skills' && (
        <div className="flex justify-center my-2 select-none" onClick={e => e.stopPropagation()}>
          <div className="inline-flex items-center bg-white rounded-full shadow-md border border-gray-200 overflow-hidden h-9">
            <button
              type="button"
              onMouseDown={e => { e.preventDefault(); addSkillEntry(); }}
              className="flex items-center gap-1.5 h-full bg-[#2DC08D] hover:bg-[#25A175] text-white font-bold text-[13px] px-4 transition-colors whitespace-nowrap"
            >
              <Ic.Plus /> Skill
            </button>
            <button
              type="button"
              onMouseDown={e => { e.preventDefault(); addSkillGroup(); }}
              className="flex items-center gap-1.5 h-full bg-[#6B5EE1] hover:bg-[#5A4ED0] text-white font-bold text-[13px] px-4 transition-colors whitespace-nowrap"
            >
              <Ic.Plus /> Group
            </button>
            <div className="w-px h-6 bg-gray-200" />
            {sectionOrder.indexOf('skills') > 0 && (
              <button type="button" title="Move section up" onMouseDown={e => { e.preventDefault(); moveSection('skills', -1); }} className="px-3 h-full flex items-center transition-colors hover:bg-gray-50 text-gray-700">
                <Ic.ChevUp />
              </button>
            )}
            {sectionOrder.indexOf('skills') < sectionOrder.length - 1 && (
              <button type="button" title="Move section down" onMouseDown={e => { e.preventDefault(); moveSection('skills', 1); }} className="px-3 h-full flex items-center transition-colors hover:bg-gray-50 text-gray-700">
                <Ic.ChevDown />
              </button>
            )}
            <div className="w-px h-6 bg-gray-200" />
            <button
              type="button"
              title="Rearrange Skills"
              onMouseDown={e => { e.preventDefault(); setSkillsRearrangeMode(!skillsRearrangeMode); }}
              className={`px-3 h-full flex items-center transition-colors ${skillsRearrangeMode ? 'bg-gray-100 text-[#2DC08D]' : 'hover:bg-gray-50 text-gray-700'}`}
            >
              <Ic.Grip />
            </button>
            <button
              type="button"
              title={activeEntry && (activeEntry.startsWith('sk-') || activeEntry.startsWith('grp-')) ? 'Delete selected' : 'Select a skill or group to delete'}
              onMouseDown={e => { e.preventDefault(); handleDeleteSkillItem(); }}
              className={`px-3 h-full flex items-center transition-colors ${(activeEntry && (activeEntry.startsWith('sk-') || activeEntry.startsWith('grp-'))) ? 'text-gray-700 hover:bg-red-50 hover:text-red-500' : 'text-gray-300 cursor-default'}`}
            >
              <Ic.Trash />
            </button>
            <button
              type="button"
              title="Section settings"
              onMouseDown={e => { e.preventDefault(); setSectionSettingsOpen(prev => ({ ...prev, skills: !prev.skills })); }}
              className="px-3 h-full flex items-center hover:bg-gray-50 text-gray-700 transition-colors"
            >
              <SettingsIcon />
            </button>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-2 py-1 px-1">
        {skillsAreGrouped ? (
          skillGroups.map((g, gIdx) => (
            <div
              key={g.id}
              data-page-breakable
              className="flex flex-wrap items-center gap-1.5"
              draggable={skillsRearrangeMode}
              onDragStart={(e) => handleDragStart(e, 'group', gIdx)}
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, 'group', gIdx)}
            >
              {skillsRearrangeMode && (
                <div className="cursor-move text-gray-400 hover:text-gray-700 pr-1 select-none flex items-center"><Ic.Grip /></div>
              )}
              <div
                onClick={(e) => { e.stopPropagation(); setActiveEntry(`grp-${g.id}`); }}
                className={`font-semibold text-[11px] text-gray-800 mr-1 border-b-2 transition-colors ${activeEntry === `grp-${g.id}` ? 'border-[#6B5EE1]' : 'border-transparent'}`}
              >
                <Editable value={g.label} onChange={v => updateSkillGroup(g.id, { label: v })} placeholder="Group Name" className="text-[11px] font-bold" />
                <span className="ml-1">:</span>
              </div>
              {g.skills.map((s, i) => {
                const key = `sk-grp-${g.id}-${i}`;
                const isActive = activeEntry === key;
                return (
                  <div
                    key={key}
                    className={`flex items-center gap-1 ${skillsRearrangeMode ? 'cursor-move' : ''}`}
                    draggable={skillsRearrangeMode}
                    onDragStart={(e) => { e.stopPropagation(); handleDragStart(e, 'skill', i, g.id); }}
                    onDragEnd={handleDragEnd}
                    onDragOver={handleDragOver}
                    onDrop={(e) => { e.stopPropagation(); handleDrop(e, 'skill', i, g.id); }}
                  >
                    <div onClick={e => { e.stopPropagation(); setActiveEntry(key); }} className={`rounded px-1.5 py-0.5 transition-all border ${isPreviewMode ? 'border-transparent' : isActive ? 'border-brand-green/70 bg-green-50/40' : 'border-transparent bg-gray-100 hover:bg-gray-200'}`}>
                      <Editable value={s} onChange={v => updateGroupedSkill(g.id, i, v)} placeholder="Skill" className="text-[10px] text-gray-700" />
                    </div>
                    {i < g.skills.length - 1 && <span className="text-[10px] text-gray-400 select-none">•</span>}
                  </div>
                );
              })}
              {activeSection === 'skills' && !skillsRearrangeMode && (
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); addSkillEntry(g.id); }}
                  className="w-5 h-5 ml-1 rounded-full border border-gray-200 text-gray-400 flex items-center justify-center hover:border-brand-green hover:text-brand-green hover:bg-green-50 transition-colors text-[14px]"
                  title="Add skill to this group"
                >
                  +
                </button>
              )}
            </div>
          ))
        ) : (
          <div data-page-breakable className="flex flex-wrap gap-1.5">
            {data.skills.map((s, i) => {
              const key = `sk-flat-${i}`;
              const isActive = activeEntry === key;
              return (
                <div
                  key={key}
                  className={`flex items-center gap-1 ${skillsRearrangeMode ? 'cursor-move' : ''}`}
                  draggable={skillsRearrangeMode}
                  onDragStart={(e) => handleDragStart(e, 'skill', i)}
                  onDragEnd={handleDragEnd}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, 'skill', i)}
                >
                  <div onClick={e => { e.stopPropagation(); setActiveEntry(key); }} className={`rounded px-2 py-0.5 transition-all border ${isPreviewMode ? 'border-transparent' : isActive ? 'border-brand-green/70 bg-green-50/40' : 'border-transparent bg-gray-100 hover:bg-gray-200'}`}>
                    <Editable value={s} onChange={v => { const arr = [...data.skills]; arr[i] = v; up({ skills: arr }); }} placeholder="Skill" className="text-[10px] text-gray-700" />
                  </div>
                  {i < data.skills.length - 1 && <span className="text-[10px] text-gray-400 select-none">•</span>}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  const renderCertification = () => (
    <div className={secCls('certification')} onClick={() => clickSection('certification')}>
      <SecHead label={labels.certification} onChange={v => setLabel('certification', v)} />
      {activeSection === 'certification' && <Toolbar onAdd={() => up({ certification: [...data.certification, { id: nanoid(), courseTitle: 'Course Title', institution: 'Which institution provided the course?' }] })} onSettings={() => { }} showCal={false} onMoveUp={() => moveSection('certification', -1)} onMoveDown={() => moveSection('certification', 1)} isFirst={sectionOrder.indexOf('certification') === 0} isLast={sectionOrder.indexOf('certification') === sectionOrder.length - 1} />}
      {data.certification.map((c, i) => (
        <Entry
          key={c.id}
          id={c.id}
          index={i}
          active={activeEntry}
          onActivate={setActiveEntry}
          onMoveUp={() => moveEntryByIndex('certification', i, -1)}
          onMoveDown={() => moveEntryByIndex('certification', i, 1)}
          onDelete={() => deleteEntryByIndex('certification', i)}
          canDelete={true}
          arrKey="certification"
          onReorder={(from, to) => reorderEntryByIndex('certification', from, to)}
          isPreviewMode={isPreviewMode}
          isFirst={i === 0}
          isLast={i === data.certification.length - 1}
          onAddEntry={() => up({ certification: [...data.certification, { id: nanoid(), courseTitle: 'Course Title', institution: 'Which institution provided the course?' }] })}
        >
          <div className="flex items-center gap-1.5 flex-wrap">
            <Editable value={c.courseTitle} onChange={v => certUp(i, { courseTitle: v })} placeholder="Course Title" className="text-[10px] text-brand-green font-semibold" />
            <span className="text-[10px] text-gray-400">—</span>
            <Editable value={c.institution} onChange={v => certUp(i, { institution: v })} placeholder="Which institution provided the course?" className="text-[10px] text-gray-600" />
          </div>
        </Entry>
      ))}
    </div>
  );

  const renderProjects = () => (
    <div className={secCls('projects')} onClick={() => clickSection('projects')}>
      <SecHead label={labels.projects} onChange={v => setLabel('projects', v)} />
      {activeSection === 'projects' && (
        <Toolbar
          onAdd={() => up({ projects: [...data.projects, { id: nanoid(), name: 'Project Name', location: 'Location', datePeriod: 'Date period', outcome: 'What was a successful outcome of your work?' }] })}
          onSettings={() => { }}
          showCal={false}
          onMoveUp={() => moveSection('projects', -1)}
          onMoveDown={() => moveSection('projects', 1)}
          isFirst={sectionOrder.indexOf('projects') === 0}
          isLast={sectionOrder.indexOf('projects') === sectionOrder.length - 1}
        />
      )}
      {data.projects.map((p, i) => (
        <Entry
          key={p.id}
          id={p.id}
          index={i}
          active={activeEntry}
          onActivate={setActiveEntry}
          onMoveUp={() => moveEntryByIndex('projects', i, -1)}
          onMoveDown={() => moveEntryByIndex('projects', i, 1)}
          onDelete={() => deleteEntryByIndex('projects', i)}
          canDelete={true}
          arrKey="projects"
          onReorder={(from, to) => reorderEntryByIndex('projects', from, to)}
          isPreviewMode={isPreviewMode}
          isFirst={i === 0}
          isLast={i === data.projects.length - 1}
          onAddEntry={() => up({ projects: [...data.projects, { id: nanoid(), name: 'Project Name', location: 'Location', datePeriod: 'Date period', outcome: 'What was a successful outcome of your work?' }] })}
        >
          <div>
            <div className="flex justify-between items-baseline gap-2">
              <Editable value={p.name} onChange={v => projUp(i, { name: v })} placeholder="Project Name" className="text-[11px] text-brand-green flex-1 min-w-0" />
              <Editable value={p.location} onChange={v => projUp(i, { location: v })} placeholder="Location" className="text-[10px] text-gray-500 shrink-0 text-right" />
            </div>
            <div className="flex justify-end">
              <DatePeriodField
                value={p.datePeriod}
                onChange={v => projUp(i, { datePeriod: v })}
                pickerOpen={datePickerId === p.id}
                onOpenPicker={() => openDatePicker(p.id)}
                onClosePicker={closeDatePicker}
                onConfirm={v => projUp(i, { datePeriod: v })}
              />
            </div>
          </div>
          <div className="flex gap-1 mt-0.5 items-start"><span className="text-[10px] text-gray-500 shrink-0 mt-px">•</span><Editable value={p.outcome} onChange={v => projUp(i, { outcome: v })} multiline placeholder="What was a successful outcome?" className="text-[10px] text-gray-600 flex-1 leading-relaxed" /></div>
        </Entry>
      ))}
    </div>
  );

  const langUp = (i: number, p: Partial<LanguageEntry>) => {
    const arr = [...(data.languages || [])];
    arr[i] = { ...arr[i], ...p };
    up({ languages: arr });
  };

  const renderLanguages = () => {
    const langs = data.languages || [];
    return (
      <div className={secCls('languages')} onClick={() => clickSection('languages')}>
        <SecHead label={labels.languages || 'Languages'} onChange={v => setLabel('languages', v)} />
        {activeSection === 'languages' && (
          <Toolbar
            onAdd={() => up({ languages: [...langs, { id: nanoid(), name: 'Language', level: 5, label: 'Proficient' }] })}
            onSettings={() => { }}
            showCal={false}
            onMoveUp={() => moveSection('languages', -1)}
            onMoveDown={() => moveSection('languages', 1)}
            onDeleteSection={() => removeSection('languages')}
            isFirst={sectionOrder.indexOf('languages') === 0}
            isLast={sectionOrder.indexOf('languages') === sectionOrder.length - 1}
          />
        )}
        <div className="grid grid-cols-2 gap-5">
          {langs.map((l, i) => (
            <Entry
              key={l.id} id={l.id} index={i} active={activeEntry} onActivate={setActiveEntry}
              onMoveUp={() => moveEntryByIndex('languages', i, -1)}
              onMoveDown={() => moveEntryByIndex('languages', i, 1)}
              onDelete={() => deleteEntryByIndex('languages', i)}
              canDelete={true}
              arrKey="languages"
              onReorder={(f, t) => reorderEntryByIndex('languages', f, t)}
              isPreviewMode={isPreviewMode}
              isFirst={i === 0} isLast={i === langs.length - 1}
              onAddEntry={() => up({ languages: [...langs, { id: nanoid(), name: 'Language', level: 5, label: 'Proficient' }] })}
            >
              <div>
                <div className="flex items-baseline gap-1.5">
                  <Editable value={l.name} onChange={v => langUp(i, { name: v })} placeholder="Language" className="text-[11px] font-bold text-gray-800" />
                  <Editable value={l.label} onChange={v => langUp(i, { label: v })} placeholder="Proficiency" className="text-[9px] text-gray-500" />
                </div>
                <div className="flex gap-[3px] mt-1">
                  {[1, 2, 3, 4, 5].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={(e) => {
                        if (!isPreviewMode) {
                          e.stopPropagation();
                          langUp(i, { level: lvl });
                        }
                      }}
                      className={`w-[7px] h-[7px] rounded-full transition-colors ${lvl <= l.level ? 'bg-brand-green' : 'bg-gray-300'}`}
                    />
                  ))}
                </div>
              </div>
            </Entry>
          ))}
        </div>
      </div>
    );
  };

  const strUp = (i: number, p: Partial<StrengthEntry>) => {
    const arr = [...(data.strengths || [])];
    arr[i] = { ...arr[i], ...p };
    up({ strengths: arr });
  };

  const renderStrengths = () => {
    const strs = data.strengths || [];
    return (
      <div className={secCls('strengths')} onClick={() => clickSection('strengths')}>
        <SecHead label={labels.strengths || 'Strengths'} onChange={v => setLabel('strengths', v)} />
        {activeSection === 'strengths' && (
          <Toolbar
            onAdd={() => up({ strengths: [...strs, { id: nanoid(), label: 'Strength', description: 'Description' }] })}
            onSettings={() => { }}
            showCal={false}
            onMoveUp={() => moveSection('strengths', -1)}
            onMoveDown={() => moveSection('strengths', 1)}
            onDeleteSection={() => removeSection('strengths')}
            isFirst={sectionOrder.indexOf('strengths') === 0}
            isLast={sectionOrder.indexOf('strengths') === sectionOrder.length - 1}
          />
        )}
        <div className="grid grid-cols-3 gap-2">
          {strs.map((st, i) => (
            <Entry
              key={st.id} id={st.id} index={i} active={activeEntry} onActivate={setActiveEntry}
              onMoveUp={() => moveEntryByIndex('strengths', i, -1)}
              onMoveDown={() => moveEntryByIndex('strengths', i, 1)}
              onDelete={() => deleteEntryByIndex('strengths', i)}
              canDelete={true}
              arrKey="strengths"
              onReorder={(f, t) => reorderEntryByIndex('strengths', f, t)}
              isPreviewMode={isPreviewMode}
              isFirst={i === 0} isLast={i === strs.length - 1}
              onAddEntry={() => up({ strengths: [...strs, { id: nanoid(), label: 'Strength', description: 'Description' }] })}
            >
              <div className="flex gap-[5px] px-2 py-[6px] border border-gray-200 rounded-[3px] bg-white h-full relative">
                {activeEntry === st.id && !isPreviewMode && (
                  <div className="absolute -inset-0.5 rounded border border-brand-green/40 pointer-events-none" />
                )}
                <div className="w-3 h-3 shrink-0 border-[1.2px] border-gray-800 rounded-sm flex items-center justify-center mt-[1px]">
                  <span className="text-[8px] text-gray-800 font-bold">✓</span>
                </div>
                <div className="flex-1 min-w-0">
                  <Editable value={st.label} onChange={v => strUp(i, { label: v })} placeholder="Strength Name" className="text-[10px] font-bold text-gray-800 block" />
                  <Editable value={st.description} onChange={v => strUp(i, { description: v })} multiline placeholder="Description" className="text-[8px] text-gray-500 leading-[1.3] mt-[2px] block" />
                </div>
              </div>
            </Entry>
          ))}
        </div>
      </div>
    );
  };

  const indUp = (i: number, p: Partial<IndustryExpertiseEntry>) => {
    const arr = [...(data.industryExpertise || [])];
    arr[i] = { ...arr[i], ...p };
    up({ industryExpertise: arr });
  };

  const renderIndustryExpertise = () => {
    const inds = data.industryExpertise || [];
    return (
      <div className={secCls('industryExpertise')} onClick={() => clickSection('industryExpertise')}>
        <SecHead label={labels.industryExpertise || 'Industry Expertise'} onChange={v => setLabel('industryExpertise', v)} />
        {activeSection === 'industryExpertise' && (
          <Toolbar
            onAdd={() => up({ industryExpertise: [...inds, { id: nanoid(), label: '', level: 0.5 }] })}
            onSettings={() => { }}
            showCal={false}
            onMoveUp={() => moveSection('industryExpertise', -1)}
            onMoveDown={() => moveSection('industryExpertise', 1)}
            onDeleteSection={() => removeSection('industryExpertise')}
            isFirst={sectionOrder.indexOf('industryExpertise') === 0}
            isLast={sectionOrder.indexOf('industryExpertise') === sectionOrder.length - 1}
          />
        )}
        <div className="grid grid-cols-3 gap-4 mt-2">
          {inds.map((ind, i) => (
            <Entry
              key={ind.id} id={ind.id} index={i} active={activeEntry} onActivate={setActiveEntry}
              onMoveUp={() => moveEntryByIndex('industryExpertise', i, -1)}
              onMoveDown={() => moveEntryByIndex('industryExpertise', i, 1)}
              onDelete={() => deleteEntryByIndex('industryExpertise', i)}
              canDelete={true}
              arrKey="industryExpertise"
              onReorder={(f, t) => reorderEntryByIndex('industryExpertise', f, t)}
              isPreviewMode={isPreviewMode}
              isFirst={i === 0} isLast={i === inds.length - 1}
              onAddEntry={() => up({ industryExpertise: [...inds, { id: nanoid(), label: '', level: 0.5 }] })}
            >
              <div className={!isPreviewMode ? "p-3 bg-white border border-gray-200 rounded-sm shadow-sm flex flex-col justify-center relative min-h-[60px]" : "mb-2"}>
                {activeEntry === ind.id && !isPreviewMode && (
                  <div className="absolute inset-0 border border-[#2DC08D] rounded-sm pointer-events-none z-10" />
                )}

                <Editable
                  value={ind.label}
                  onChange={v => indUp(i, { label: v })}
                  placeholder="Field or industry"
                  className={!isPreviewMode ? "text-[12px] text-gray-500 block mb-3" : "text-[10px] font-bold mb-1 block text-gray-800"}
                />

                {!isPreviewMode ? (
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={ind.level}
                    onChange={(e) => indUp(i, { level: parseFloat(e.target.value) })}
                    className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    style={{ accentColor: '#1f2937' }}
                  />
                ) : (
                  <div className="relative h-[2px] bg-gray-200 rounded-sm">
                    <div className="h-[2px] bg-brand-green rounded-sm pointer-events-none" style={{ width: `${ind.level * 100}%` }} />
                    <div className="absolute top-[-3px] w-2 h-2 bg-brand-green rounded-full pointer-events-none" style={{ left: `calc(${ind.level * 100}% - 4px)` }} />
                  </div>
                )}
              </div>
            </Entry>
          ))}
        </div>
      </div>
    );
  };

  const getSectionLabel = (id: string) => {
    if (labels[id]) return labels[id];
    const presets: Record<string, string> = {
      header: 'Header',
      summary: 'Summary',
      experience: 'Experience',
      education: 'Education',
      keyAchievements: 'Key Achievements',
      skills: 'Skills',
      certification: 'Certification',
      projects: 'Projects',
      languages: 'Languages',
      strengths: 'Strengths',
      industryExpertise: 'Industry Expertise',
      volunteering: 'Volunteering',
      interests: 'Interests',
      myTime: 'My Time',
    };
    return presets[id] || 'New Section';
  };

  const addSectionAtIndex = (sectionId: string, index: number) => {
    const nextOrder = [...sectionOrder];
    if (!nextOrder.includes(sectionId)) {
      nextOrder.splice(index + 1, 0, sectionId);
      onSectionsChange(nextOrder);
    }

    onSectionClick(sectionId);
    setActiveEntry(null);
  };

  const addEntryForSection = (sectionId: string) => {
    switch (sectionId) {
      case 'summary':
        onSectionClick('summary');
        break;
      case 'experience':
        up({ experience: [...data.experience, { id: nanoid(), company: 'Company Name', title: 'Title', location: 'Location', datePeriod: 'Date period', bullets: ['Highlight your accomplishments, using numbers if possible.'] }] });
        break;
      case 'education':
        up({ education: [...data.education, { id: nanoid(), school: 'School or University', degree: 'Degree and Field of Study', location: 'Location', datePeriod: 'Date period' }] });
        break;
      case 'keyAchievements':
        up({ keyAchievements: [...data.keyAchievements, { id: nanoid(), title: 'Your Achievement', description: 'Describe what you did and the impact it had.' }] });
        break;
      case 'skills':
        up({ skills: [...data.skills, 'New Skill'] });
        break;
      case 'certification':
        up({ certification: [...data.certification, { id: nanoid(), courseTitle: 'Course Title', institution: 'Which institution provided the course?' }] });
        break;
      case 'projects':
        up({ projects: [...data.projects, { id: nanoid(), name: 'Project Name', location: 'Location', datePeriod: 'Date period', outcome: 'What was a successful outcome of your work?' }] });
        break;
      case 'languages':
        up({ languages: [...(data.languages || []), { id: nanoid(), name: 'Language', level: 5, label: 'Proficient' }] });
        break;
      case 'strengths':
        up({ strengths: [...(data.strengths || []), { id: nanoid(), label: 'Strength', description: 'Description' }] });
        break;
      case 'industryExpertise':
        up({ industryExpertise: [...(data.industryExpertise || []), { id: nanoid(), label: '', level: 0.5 }] });
        break;
      case 'volunteering':
        up({ volunteering: [...(data.volunteering || []), { id: nanoid(), organization: 'Organization', title: 'Role', datePeriod: 'Date', description: 'Description' }] });
        break;
      case 'interests':
        up({ interests: [...(data.interests || []), { id: nanoid(), icon: '♥', text: 'Interest details' }] });
        break;
      case 'myTime':
        up({ myTime: [...(data.myTime || []), { id: nanoid(), label: 'Activity / Initiative' }] });
        break;
      default:
        // Custom sections are not structured — append a placeholder to summary instead
        up({ summary: data.summary + '\n\n[New content]' });
        break;
    }
  };

  const standardSectionIds = ['header', 'summary', 'experience', 'education', 'keyAchievements', 'skills', 'certification', 'projects', 'languages', 'strengths', 'industryExpertise', 'volunteering', 'interests', 'myTime'];

  const handleAddSpecificSection = (targetId: string, index: number) => {
    if (targetId === 'summary') {
      if (!sectionOrder.includes('summary')) {
        addSectionAtIndex('summary', index);
      } else {
        onSectionClick('summary');

      }
      return;
    }
    if (!sectionOrder.includes(targetId)) {
      addSectionAtIndex(targetId, index);
      return;
    }
    onSectionClick(targetId);
  };

const renderVolunteering = () => {
    const vols = data.volunteering || [];
    return (
      <div className={secCls('volunteering')} onClick={() => clickSection('volunteering')}>
        <SecHead label={labels.volunteering || 'Volunteering'} onChange={v => setLabel('volunteering', v)} />
        {activeSection === 'volunteering' && (
          <Toolbar
            onAdd={() => up({ volunteering: [...vols, { id: nanoid(), organization: 'Organization', title: 'Role', datePeriod: 'Date', description: 'Description' }] })}
            onSettings={() => { }}
            showCal={false}
            onMoveUp={() => moveSection('volunteering', -1)}
            onMoveDown={() => moveSection('volunteering', 1)}
            onDeleteSection={() => removeSection('volunteering')}
            isFirst={sectionOrder.indexOf('volunteering') === 0}
            isLast={sectionOrder.indexOf('volunteering') === sectionOrder.length - 1}
          />
        )}
        <div className="flex flex-col gap-2 mt-2">
          {vols.map((v, i) => (
            <Entry
              key={v.id} id={v.id} index={i} active={activeEntry} onActivate={setActiveEntry}
              onMoveUp={() => moveEntryByIndex('volunteering', i, -1)}
              onMoveDown={() => moveEntryByIndex('volunteering', i, 1)}
              onDelete={() => deleteEntryByIndex('volunteering', i)}
              canDelete={true}
              arrKey="volunteering"
              onReorder={(f, t) => reorderEntryByIndex('volunteering', f, t)}
              isPreviewMode={isPreviewMode}
              isFirst={i === 0} isLast={i === vols.length - 1}
              onAddEntry={() => up({ volunteering: [...vols, { id: nanoid(), organization: 'Organization', title: 'Role', datePeriod: 'Date', description: 'Description' }] })}
            >
              <div>
                <div className="flex justify-between items-baseline gap-2">
                  <Editable value={v.organization} onChange={val => volUp(i, { organization: val })} placeholder="Organization" className="text-[11px] font-bold text-brand-green flex-1 min-w-0" />
                  <DatePeriodField
                    value={v.datePeriod}
                    onChange={val => volUp(i, { datePeriod: val })}
                    pickerOpen={datePickerId === v.id}
                    onOpenPicker={() => openDatePicker(v.id)}
                    onClosePicker={closeDatePicker}
                    onConfirm={val => volUp(i, { datePeriod: val })}
                  />
                </div>
                <Editable value={v.title} onChange={val => volUp(i, { title: val })} placeholder="Role" className="text-[10px] text-gray-800 font-semibold mt-0.5" />
                <div className="flex gap-1 mt-0.5 items-start">
                  <span className="text-[10px] text-gray-500 shrink-0 mt-px">•</span>
                  <Editable value={v.description} onChange={val => volUp(i, { description: val })} multiline placeholder="Description" className="text-[10px] text-gray-600 flex-1 leading-relaxed" />
                </div>
              </div>
            </Entry>
          ))}
        </div>
      </div>
    );
  };

const renderInterests = () => {
    const ints = data.interests || [];
    return (
      <div className={secCls('interests')} onClick={() => clickSection('interests')}>
        <SecHead label={labels.interests || 'Interests'} onChange={v => setLabel('interests', v)} />
        {activeSection === 'interests' && (
          <Toolbar
            onAdd={() => up({ interests: [...ints, { id: nanoid(), icon: '♥', text: 'Interest details' }] })}
            onSettings={() => { }}
            showCal={false}
            onMoveUp={() => moveSection('interests', -1)}
            onMoveDown={() => moveSection('interests', 1)}
            onDeleteSection={() => removeSection('interests')}
            isFirst={sectionOrder.indexOf('interests') === 0}
            isLast={sectionOrder.indexOf('interests') === sectionOrder.length - 1}
          />
        )}
        <div className="grid grid-cols-3 gap-2 mt-2">
          {ints.map((int, i) => (
            <Entry
              key={int.id} id={int.id} index={i} active={activeEntry} onActivate={setActiveEntry}
              onMoveUp={() => moveEntryByIndex('interests', i, -1)}
              onMoveDown={() => moveEntryByIndex('interests', i, 1)}
              onDelete={() => deleteEntryByIndex('interests', i)}
              canDelete={true}
              arrKey="interests"
              onReorder={(f, t) => reorderEntryByIndex('interests', f, t)}
              isPreviewMode={isPreviewMode}
              isFirst={i === 0} isLast={i === ints.length - 1}
              onAddEntry={() => up({ interests: [...ints, { id: nanoid(), icon: '♥', text: 'Interest details' }] })}
            >
              <div className="flex items-center gap-1.5">
                <Editable value={int.icon} onChange={v => intUp(i, { icon: v })} placeholder="♥" className="text-[12px] text-brand-green shrink-0" />
                <Editable value={int.text} onChange={v => intUp(i, { text: v })} placeholder="Interest details" className="text-[10px] text-gray-700" />
              </div>
            </Entry>
          ))}
        </div>
      </div>
    );
  };

const renderMyTime = () => {
    const items = data.myTime || [];
    const count = Math.max(1, items.length);
    const R = 35;
    const C = 2 * Math.PI * R;
    const len = C / count;
    const gap = 3;
    const cx = 80, cy = 80;

    const moveMyTimeEntry = (i: number, dir: number) => {
      const arr = [...items];
      if (i + dir < 0 || i + dir >= arr.length) return;
      const [moved] = arr.splice(i, 1);
      arr.splice(i + dir, 0, moved);
      up({ myTime: arr });
    };

    const deleteMyTimeEntry = (i: number) => {
      const arr = [...items];
      arr.splice(i, 1);
      up({ myTime: arr });
    };

    const reorderMyTimeEntry = (from: number, to: number) => {
      if (from === to) return;
      const arr = [...items];
      if (from < 0 || from >= arr.length || to < 0 || to >= arr.length) return;
      const [moved] = arr.splice(from, 1);
      arr.splice(to, 0, moved);
      up({ myTime: arr });
    };

    return (
      <div className={secCls('myTime')} onClick={() => clickSection('myTime')}>
        <SecHead label={labels.myTime || 'My Time'} onChange={v => setLabel('myTime', v)} />
        {activeSection === 'myTime' && (
          <Toolbar
            onAdd={() => up({ myTime: [...items, { id: nanoid(), label: 'Activity / Initiative' }] })}
            onSettings={() => { }}
            showCal={false}
            onMoveUp={() => moveSection('myTime', -1)}
            onMoveDown={() => moveSection('myTime', 1)}
            onDeleteSection={() => removeSection('myTime')}
            isFirst={sectionOrder.indexOf('myTime') === 0}
            isLast={sectionOrder.indexOf('myTime') === sectionOrder.length - 1}
          />
        )}
        <div className="flex items-center mt-2">
          <svg width={160} height={160} viewBox="0 0 160 160" className="shrink-0 overflow-visible">
            {items.map((it, i) => {
              const angleRad = (i + 0.5) * (2 * Math.PI / count) - (Math.PI / 2);
              const labelRadius = 65;
              const lx = cx + labelRadius * Math.cos(angleRad);
              const ly = cy + labelRadius * Math.sin(angleRad);
              const lineX1 = cx + 45 * Math.cos(angleRad);
              const lineY1 = cy + 45 * Math.sin(angleRad);

              return (
                <g key={it.id}>
                  <circle
                    cx={cx} cy={cy} r={R}
                    fill="none" stroke="#6b7280" strokeWidth={20}
                    strokeDasharray={`${Math.max(0, len - gap)} ${C}`}
                    strokeDashoffset={-(i * len)}
                    transform={`rotate(-90 ${cx} ${cy})`}
                  />
                  <line x1={lineX1} y1={lineY1} x2={lx} y2={ly} stroke="#000" strokeWidth={1.5} />
                  <circle cx={lx} cy={ly} r={9} fill="#000" />
                  <text x={lx} y={ly} fill="#fff" fontSize="10" fontWeight="bold" textAnchor="middle" dy="3.5">
                    {String.fromCharCode(65 + i)}
                  </text>
                </g>
              );
            })}
            <circle cx={cx} cy={cy} r={22} fill="#fff" />
          </svg>
          <div className="flex-1 grid grid-cols-2 gap-x-4 gap-y-3 ml-6">
            {items.map((it, i) => (
              <Entry
                key={it.id} id={it.id} index={i} active={activeEntry} onActivate={setActiveEntry}
                onMoveUp={() => moveMyTimeEntry(i, -1)}
                onMoveDown={() => moveMyTimeEntry(i, 1)}
                onDelete={() => deleteMyTimeEntry(i)}
                canDelete={true}
                arrKey="myTime"
                onReorder={(from, to) => reorderMyTimeEntry(from, to)}
                isPreviewMode={isPreviewMode}
                isFirst={i === 0} isLast={i === items.length - 1}
                onAddEntry={() => up({ myTime: [...items, { id: nanoid(), label: 'Activity / Initiative' }] })}
              >
                <div className="flex items-center gap-2">
                  <div className="w-[16px] h-[16px] rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                    {String.fromCharCode(65 + i)}
                  </div>
                  <Editable value={it.label} onChange={val => myTimeUp(i, { label: val })} placeholder="Activity / Initiative" className="text-[11px] text-gray-800 w-full leading-tight" />
                </div>
              </Entry>
            ))}
          </div>
        </div>
      </div>
    );
  };


  const renderers: Record<string, () => React.ReactNode> = {
    header: renderHeader,
    summary: renderSummary,
    experience: renderExperience,
    education: renderEducation,
    keyAchievements: renderKeyAchievements,
    skills: renderSkills,
    certification: renderCertification,
    projects: renderProjects,
    languages: renderLanguages,
    strengths: renderStrengths,
    industryExpertise: renderIndustryExpertise,
    volunteering: renderVolunteering,
    interests: renderInterests,
    myTime: renderMyTime,
  };

  const handleAddSection = () => {
    const id = `custom-${nanoid(6)}`;
    setLabels(p => ({ ...p, [id]: 'New Section' }));
    onSectionsChange([...sectionOrder, id]);
  };

  const moveSection = (sectionId: string, direction: -1 | 1) => {
    const index = sectionOrder.indexOf(sectionId);
    if (index < 0) return;

    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= sectionOrder.length) return;

    const nextOrder = [...sectionOrder];
    const [moved] = nextOrder.splice(index, 1);
    nextOrder.splice(nextIndex, 0, moved);
    onSectionsChange(nextOrder);
  };

  const removeSection = (sectionId: string) => {
    if (REQUIRED_SECTION_IDS.has(sectionId)) return;
    const filtered = sectionOrder.filter(id => id !== sectionId);
    onSectionsChange(filtered);
    if (activeSection === sectionId) onSectionClick('summary');
  };

  const renderCustomSection = (section: CustomSection) => {
    const sidx = (data.customSections || []).findIndex(s => s.id === section.id);
    if (sidx === -1) return null;

    const custUp = (i: number, p: Partial<CustomSectionEntry>) => {
      const nextCusts = [...(data.customSections || [])];
      const nextEntries = [...nextCusts[sidx].entries];
      nextEntries[i] = { ...nextEntries[i], ...p };
      nextCusts[sidx] = { ...nextCusts[sidx], entries: nextEntries };
      up({ customSections: nextCusts });
    };

    const addCustEntry = () => {
      const nextCusts = [...(data.customSections || [])];
      nextCusts[sidx] = {
        ...nextCusts[sidx],
        entries: [
          ...nextCusts[sidx].entries,
          {
            id: nanoid(),
            title: 'Title',
            datePeriod: section.fields.date ? 'Date period' : undefined,
            icon: section.fields.icon ? '◈' : undefined,
            bullets: section.fields.description ? ['Description'] : [],
          }
        ]
      };
      up({ customSections: nextCusts });
    };

    const deleteCustEntry = (i: number) => {
      const nextCusts = [...(data.customSections || [])];
      const nextEntries = [...nextCusts[sidx].entries];
      nextEntries.splice(i, 1);
      nextCusts[sidx] = { ...nextCusts[sidx], entries: nextEntries };
      up({ customSections: nextCusts });
    };

    const moveCustEntry = (i: number, dir: -1 | 1) => {
      const toIndex = i + dir;
      const nextCusts = [...(data.customSections || [])];
      const nextEntries = [...nextCusts[sidx].entries];
      if (toIndex < 0 || toIndex >= nextEntries.length) return;
      const [moved] = nextEntries.splice(i, 1);
      nextEntries.splice(toIndex, 0, moved);
      nextCusts[sidx] = { ...nextCusts[sidx], entries: nextEntries };
      up({ customSections: nextCusts });
    };

    const reorderCustEntry = (from: number, to: number) => {
      if (from === to) return;
      const nextCusts = [...(data.customSections || [])];
      const nextEntries = [...nextCusts[sidx].entries];
      if (from < 0 || from >= nextEntries.length || to < 0 || to >= nextEntries.length) return;
      const [moved] = nextEntries.splice(from, 1);
      nextEntries.splice(to, 0, moved);
      nextCusts[sidx] = { ...nextCusts[sidx], entries: nextEntries };
      up({ customSections: nextCusts });
    };

    return (
      <div className={secCls(section.id)} onClick={() => clickSection(section.id)}>
        <SecHead label={labels[section.id] || section.label} onChange={v => setLabel(section.id, v)} />
        {activeSection === section.id && (
          <Toolbar
            onAdd={addCustEntry}
            onSettings={() => { }}
            showCal={false}
            onMoveUp={() => moveSection(section.id, -1)}
            onMoveDown={() => moveSection(section.id, 1)}
            onDeleteSection={() => removeSection(section.id)}
            isFirst={sectionOrder.indexOf(section.id) === 0}
            isLast={sectionOrder.indexOf(section.id) === sectionOrder.length - 1}
          />
        )}
        <div className="grid grid-cols-3 gap-2">
          {section.entries.map((e, i) => (
            <Entry
              key={e.id}
              id={e.id}
              index={i}
              active={activeEntry}
              onActivate={setActiveEntry}
              onMoveUp={() => moveCustEntry(i, -1)}
              onMoveDown={() => moveCustEntry(i, 1)}
              onDelete={() => deleteCustEntry(i)}
              canDelete={true}
              arrKey={`custom-${section.id}`}
              onReorder={(f, t) => reorderCustEntry(f, t)}
              isPreviewMode={isPreviewMode}
              isFirst={i === 0}
              isLast={i === section.entries.length - 1}
              onAddEntry={addCustEntry}
            >
              <div className="flex gap-3 items-start">
                {section.fields.icon && (
                  <div className="shrink-0 text-[14px] mt-0.5 text-gray-500">
                    <Editable value={e.icon || '💎'} onChange={v => custUp(i, { icon: v })} placeholder="Icon" className="text-center" />
                  </div>
                )}
                <div className="flex-1 min-w-0 flex flex-col items-start">
                  {section.fields.title && (
                    <Editable value={e.title} onChange={v => custUp(i, { title: v })} placeholder="Custom Title" className="text-[11px] text-gray-800" />
                  )}
                  {section.fields.date && (
                    <div className="mt-0.5 flex w-full">
                      <DatePeriodField
                        value={e.datePeriod || ''}
                        onChange={v => custUp(i, { datePeriod: v })}
                        pickerOpen={datePickerId === e.id}
                        onOpenPicker={() => openDatePicker(e.id)}
                        onClosePicker={closeDatePicker}
                        onConfirm={v => custUp(i, { datePeriod: v })}
                      />
                    </div>
                  )}
                  {section.fields.description && e.bullets.map((b, bi) => (
                    <div key={bi} className="flex relative w-full mt-0.5">
                      <Editable
                        value={b}
                        onChange={v => {
                          const nextBl = [...e.bullets];
                          nextBl[bi] = v;
                          custUp(i, { bullets: nextBl });
                        }}
                        multiline
                        placeholder="Custom Description"
                        className="text-[10px] text-gray-500 flex-1 leading-relaxed w-full"
                      />
                      {activeEntry === e.id && !isPreviewMode && (
                        <button
                          onClick={evt => {
                            evt.stopPropagation();
                            const nextBl = [...e.bullets];
                            nextBl.splice(bi, 1);
                            custUp(i, { bullets: nextBl });
                          }}
                          className="absolute -right-6 top-0 w-5 h-5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 flex items-center justify-center transition-colors text-[14px]"
                        >×</button>
                      )}
                    </div>
                  ))}
                  {activeEntry === e.id && section.fields.description && !isPreviewMode && (
                    <div className="mt-1 flex w-full">
                      <button
                        type="button"
                        onClick={evt => {
                          evt.stopPropagation();
                          custUp(i, { bullets: [...e.bullets, 'New detail'] });
                        }}
                        className="text-[9px] text-brand-green hover:text-green-700 font-medium px-1.5 py-0.5 rounded hover:bg-green-50 transition-colors"
                      >
                        + Bullet
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </Entry>
          ))}
        </div>
      </div>
    );
  };

  const ds = designSettings || {
    pageMargins: 3,
    sectionSpacing: 3,
    themeColor: '#2DC08D',
    fontFamily: 'Inter',
    fontSize: 2,
    lineHeight: 2,
    backgroundPattern: 'none',
    showBranding: true
  };

  const scale = ds.pageMargins / 3;
  const secSpacingMap: Record<number, string> = { 1: '8px', 2: '12px', 3: '16px', 4: '24px', 5: '32px' };

  return (
    <div
      className="canvas-container bg-white shadow-xl w-full relative"
      style={{
        width: A4_W,
        minHeight: `${A4_H}px`,
        fontFamily: `"${ds.fontFamily}", sans-serif`,
        backgroundImage: ds.backgroundPattern !== 'none' ? `url('/patterns/${ds.backgroundPattern}.svg')` : 'none',
        backgroundSize: '100% auto',
        backgroundRepeat: 'repeat-y',
        '--theme-color': ds.themeColor,
        '--theme-color-10': `${ds.themeColor}1a`,
        '--theme-color-30': `${ds.themeColor}4d`,
        '--theme-color-60': `${ds.themeColor}99`,
        '--section-spacing': secSpacingMap[ds.sectionSpacing] || '16px',
        '--font-scale': ds.fontSize === 1 ? '0.9' : ds.fontSize === 3 ? '1.1' : '1',
      } as React.CSSProperties}
    >
      <style>{`
        .canvas-container .text-\\[9px\\] { font-size: calc(9px * var(--font-scale)) !important; }
        .canvas-container .text-\\[10px\\] { font-size: calc(10px * var(--font-scale)) !important; }
        .canvas-container .text-\\[11px\\] { font-size: calc(11px * var(--font-scale)) !important; }
        .canvas-container .text-\\[12px\\] { font-size: calc(12px * var(--font-scale)) !important; }
        .canvas-container .text-\\[13px\\] { font-size: calc(13px * var(--font-scale)) !important; }
        .canvas-container .text-\\[14px\\] { font-size: calc(14px * var(--font-scale)) !important; }
        .canvas-container .text-\\[18px\\] { font-size: calc(18px * var(--font-scale)) !important; }
        .canvas-container .text-\\[22px\\] { font-size: calc(22px * var(--font-scale)) !important; }
        .canvas-container .sec-wrapper {
          margin-bottom: var(--section-spacing);
        }

        .canvas-container .text-brand-green { color: var(--theme-color) !important; }
        .canvas-container .bg-brand-green { background-color: var(--theme-color) !important; }
        .canvas-container .border-brand-green { border-color: var(--theme-color) !important; }
        .canvas-container .border-brand-green\\/30 { border-color: var(--theme-color-30) !important; }
        .canvas-container .border-brand-green\\/40 { border-color: var(--theme-color-30) !important; }
        .canvas-container .border-brand-green\\/60 { border-color: var(--theme-color-60) !important; }
        .canvas-container .border-brand-green\\/70 { border-color: var(--theme-color-60) !important; }
        .canvas-container .bg-green-50\\/10 { background-color: var(--theme-color-10) !important; }
        .canvas-container .bg-green-50\\/30 { background-color: var(--theme-color-10) !important; }
        .canvas-container .bg-green-50\\/40 { background-color: var(--theme-color-10) !important; }
        .canvas-container .bg-green-50 { background-color: var(--theme-color-10) !important; }
        .canvas-container .hover\\:bg-brand-green-hover:hover { background-color: var(--theme-color-60) !important; }
        .canvas-container .hover\\:bg-green-50:hover { background-color: var(--theme-color-10) !important; }
        .canvas-container .hover\\:text-brand-green:hover { color: var(--theme-color) !important; }
        ${ds.lineHeight !== 2 ? `.canvas-container p, .canvas-container span, .canvas-container [contenteditable] { line-height: ${ds.lineHeight === 1 ? '1.3' : '1.7'} !important; }` : ''}
        .canvas-container [data-page-breakable] {
          /* Deleted break-inside hints - JS paginator handles this now */
        }
      `}</style>
      <div style={{ paddingTop: `${48 * scale}px`, paddingBottom: `${32 * scale}px`, paddingLeft: `${40 * scale}px`, paddingRight: `${40 * scale}px` }}>
        {sectionOrder.map((id, idx) => {
          const render = renderers[id];
          const customSection = data.customSections?.find(c => c.id === id);
          const summaryIndex = sectionOrder.indexOf('summary');
          const shouldShowDivider = !isPreviewMode && (summaryIndex >= 0 ? idx >= summaryIndex && idx < sectionOrder.length - 1 : false);
          const nextSectionId = shouldShowDivider ? sectionOrder[idx + 1] : null;
          const nextSectionLabel = nextSectionId ? getSectionLabel(nextSectionId) : 'Section';

          return (
            <React.Fragment key={id}>
              <div
                className="group relative"
                onMouseEnter={() => setHoveredSection(id)}
                onMouseLeave={() => setHoveredSection(prev => prev === id ? null : prev)}
              >
                {render ? <div>{render()}</div> : customSection ? (
                  <div>{renderCustomSection(customSection)}</div>
                ) : (
                  <div className={secCls(id)} onClick={() => clickSection(id)}>
                    <SecHead label={labels[id] || 'New Section'} onChange={v => setLabel(id, v)} />
                    {activeSection === id && <Toolbar onAdd={() => { }} onDeleteSection={() => removeSection(id)} onSettings={() => { }} showCal={false} onMoveUp={() => moveSection(id, -1)} onMoveDown={() => moveSection(id, 1)} isFirst={sectionOrder.indexOf(id) === 0} isLast={sectionOrder.indexOf(id) === sectionOrder.length - 1} />}
                    <p className="text-[10px] text-gray-400 text-center py-2">Click &quot;+ Entry&quot; to add content</p>
                  </div>
                )}
              </div>
              {shouldShowDivider && nextSectionId && (
                <SectionDivider
                  nextSectionLabel={nextSectionLabel}
                  onAddSection={() => handleOpenAddSectionModal(idx + 1)}
                  onAddNextSection={() => handleAddSpecificSection(nextSectionId, idx)}
                />
              )}
            </React.Fragment>
          );
        })}
        {ds.signatureUrl && (
          <div className="mt-12 flex justify-end">
            <div className="flex flex-col items-center">
              <img src={ds.signatureUrl} alt="Signature" className="h-16 object-contain mix-blend-multiply" />
              <div className="w-48 h-px bg-gray-300 mt-1 mb-2"></div>
              <span className="text-[12px] text-gray-500 font-medium">Signature</span>
            </div>
          </div>
        )}
      </div>
      {/* Branding — flow footer, only in the live editor. Preview modal and PDF render their own. */}
      {ds.showBranding && !isPreviewMode && !hideBranding && (
        <div className="border-t border-gray-100 px-10 py-3 flex justify-between items-center">
          <span className="text-[9px] text-gray-400 font-medium">www.aynemra.site</span>
          <span className="text-[9px] text-gray-400 font-medium tracking-wide">POWERED BY AYNEMRA</span>
        </div>
      )}
      <AddSectionModal
        isOpen={sectionModalOpen}
        onClose={() => setSectionModalOpen(false)}
        onAdd={handleAddSectionFromModal}
        onAddCustom={handleAddCustomSectionFromModal}
        usedSectionLabels={sectionOrder.map(s => s.charAt(0).toUpperCase() + s.slice(1))}
      />
    </div>
  );
}
