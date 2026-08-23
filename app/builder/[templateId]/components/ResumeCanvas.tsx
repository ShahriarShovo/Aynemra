'use client';
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { nanoid } from 'nanoid';
import { ResumeData, ExperienceEntry, EducationEntry, AchievementEntry, CertificationEntry, ProjectEntry, SkillGroup } from '../types';
import { Editable, SettingsIcon } from './BuilderUI';
import HeaderSettingsPanel from './HeaderSettingsPanel';
import SectionDivider from './SectionDivider';
import DatePickerModal from './DatePickerModal';

const Ic = {
  Camera: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>,
  Plus: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  Trash: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>,
  Text: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/></svg>,
  Cal: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  List: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
  ChevDown: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"/></svg>,
  Grip: () => <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><circle cx="8" cy="6" r="1.4"/><circle cx="16" cy="6" r="1.4"/><circle cx="8" cy="12" r="1.4"/><circle cx="16" cy="12" r="1.4"/><circle cx="8" cy="18" r="1.4"/><circle cx="16" cy="18" r="1.4"/></svg>,
};

interface ToolbarProps {
  onAdd: () => void;
  onDelete?: () => void;
  onSettings?: () => void;
  onCalendar?: () => void;
  onAddBullet?: () => void;
  showCal?: boolean;
  hasActiveEntry?: boolean;
  extraActions?: React.ReactNode;
}

const Toolbar = ({ onAdd, onDelete, onSettings, onCalendar, onAddBullet, showCal = true, hasActiveEntry = false, extraActions }: ToolbarProps) => (
  <div className="flex justify-center my-2 select-none" onClick={e => e.stopPropagation()}>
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

      <button type="button" title="Entry options" className="px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 transition-colors">
        <Ic.ChevDown />
      </button>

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
        className={`px-2.5 py-1.5 transition-colors ${
          hasActiveEntry ? 'text-gray-600 hover:bg-gray-50' : 'text-gray-300 cursor-default'
        }`}
      >
        <Ic.List />
      </button>

      <button
        type="button"
        title={hasActiveEntry ? 'Delete selected entry' : 'Select an entry to delete'}
        onMouseDown={e => { e.preventDefault(); if (hasActiveEntry) onDelete?.(); }}
        className={`px-2.5 py-1.5 transition-colors ${
          hasActiveEntry ? 'text-gray-500 hover:bg-red-50 hover:text-red-500' : 'text-gray-300 cursor-default'
        }`}
      >
        <Ic.Trash />
      </button>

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

const SecHead = ({ label, onChange }: { label:string; onChange:(v:string)=>void }) => (
  <div className="mb-2">
    <div className="text-center">
      <Editable value={label} onChange={onChange} className="text-[11px] font-bold text-gray-700 tracking-widest uppercase"/>
    </div>
    <div className="border-b border-gray-400"/>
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
};

const Entry = ({ id, index, active, onActivate, children, onMoveUp, onMoveDown, onDelete, canDelete = true, onDateOpen, onTextDecorate, onSettings }: EntryProps) => {
  const visible = active === id;
  return (
    <div
      onClick={e => { e.stopPropagation(); onActivate(id); }}
      data-entry-id={id}
      className={`relative p-1.5 mb-2 rounded transition-all cursor-pointer border ${active === id ? 'border-brand-green/60 bg-green-50/30' : 'border-transparent hover:border-gray-200 hover:bg-gray-50/40'}`}
    >
      {/* Floating entry controls (up/down/delete etc) - visible only when entry is active (clicked) */}
      <div className={`absolute -right-2 -top-2 z-30 transition-opacity ${visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
        <div className="pointer-events-auto flex items-center gap-1 bg-white rounded-full border border-gray-200 shadow-sm p-1">
          <button type="button" onClick={e => { e.stopPropagation(); onMoveUp?.(); }} title="Move up" className="text-xs text-gray-600 hover:text-gray-800 px-1">↑</button>
          <button type="button" onClick={e => { e.stopPropagation(); onMoveDown?.(); }} title="Move down" className="text-xs text-gray-600 hover:text-gray-800 px-1">↓</button>
          <button type="button" onClick={e => { e.stopPropagation(); onTextDecorate?.('bold'); }} title="Bold" className="text-xs text-gray-600 hover:text-gray-800 px-1">T</button>
          {onDateOpen && (
            <button type="button" onClick={e => { e.stopPropagation(); onDateOpen(); }} title="Date period" className="text-xs text-gray-600 hover:text-gray-800 px-1">📅</button>
          )}
          {canDelete && (
            <button type="button" onClick={e => { e.stopPropagation(); onDelete?.(); }} title="Delete" className="text-xs text-red-500 hover:text-red-600 px-1">✕</button>
          )}
          <button type="button" onClick={e => { e.stopPropagation(); onSettings?.(); }} title="Settings" className="text-xs text-gray-600 hover:text-gray-800 px-1">⚙</button>
        </div>
      </div>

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
  <div className="relative shrink-0" onClick={e => e.stopPropagation()}>
    {/* Added onClick here and cursor-pointer to show it's clickable */}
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
        onClick={onOpenPicker} // Optional: Add here too if Editable blocks bubbling
      />
    </div>
    
    {pickerOpen && (
      <DatePickerModal
        align="right"
        onConfirm={v => { 
          onConfirm(v); 
          onClosePicker(); 
        }}
        onClose={onClosePicker}
      />
    )}
  </div>
);
interface Props { data:ResumeData; sectionOrder:string[]; activeSection:string|null; onSectionClick:(id:string)=>void; onChange:(d:ResumeData)=>void; onSectionsChange:(s:string[])=>void; isAtsMode?: boolean; }

export default function ResumeCanvas({ data, sectionOrder, activeSection, onSectionClick, onChange, onSectionsChange, isAtsMode = true }: Props) {
  const [showHdrSettings, setShowHdrSettings] = useState(false);
  const [activeEntry, setActiveEntry] = useState<string|null>(null);
  const [labels, setLabels] = useState<Record<string,string>>({ summary:'Summary', experience:'Experience', education:'Education', keyAchievements:'Key Achievements', skills:'Skills', certification:'Certification', projects:'Projects' });
  const [datePickerId, setDatePickerId] = useState<string | null>(null);
  const [summaryComposerOpen, setSummaryComposerOpen] = useState(false);
  const [hoveredSection, setHoveredSection] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [skillsRearrangeMode, setSkillsRearrangeMode] = useState(false);
  const dragSkillRef = useRef<{ type: 'group' | 'skill'; groupId?: string; index: number } | null>(null);

  const REQUIRED_SECTION_IDS = new Set(['header', 'summary', 'experience', 'education', 'keyAchievements', 'skills', 'certification', 'projects']);

  const up = useCallback((p:Partial<ResumeData>) => onChange({ ...data, ...p }), [data, onChange]);
  const upH = (p:Partial<ResumeData['header']>) => up({ header: { ...data.header, ...p } });
  const upHS = (k:keyof ResumeData['headerSettings'], v:boolean) => up({ headerSettings: { ...data.headerSettings, [k]: v } });
  const setLabel = (id:string, v:string) => setLabels(p => ({ ...p, [id]: v }));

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

  const clickSection = (id:string) => {
    onSectionClick(id);
    setSectionToolbarOpen(id);
    if (id === 'summary') setSummaryComposerOpen(true);
    if (activeSection !== id) setActiveEntry(null);
  };

  const closeSectionSettings = (id: string) => setSectionSettingsOpen(prev => ({ ...prev, [id]: false }));

  const renderSectionTitleToolbar = (sectionId: string, index: number) => {
    const isRequired = REQUIRED_SECTION_IDS.has(sectionId);
    return (
      <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-40 pointer-events-auto">
        <div className="inline-flex items-center gap-2 bg-white rounded-full border border-gray-200 shadow px-3 py-1">
          <button onClick={(e) => { e.stopPropagation(); addEntryForSection(sectionId); }} className="text-[13px] font-semibold text-brand-green px-2">+ Entry</button>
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

  const secCls = (id:string) => `mb-4 rounded-lg border border-transparent transition-all duration-200 ${activeSection===id ? 'border-brand-green/30 bg-green-50/10' : 'hover:border-gray-200'} ${isAtsMode ? 'px-1' : ''}`;

  const expUp = (i:number, p:Partial<ExperienceEntry>) => up({ experience: data.experience.map((e,j) => j === i ? { ...e, ...p } : e) });
  const eduUp = (i:number, p:Partial<EducationEntry>) => up({ education: data.education.map((e,j) => j === i ? { ...e, ...p } : e) });
  const achUp = (i:number, p:Partial<AchievementEntry>) => up({ keyAchievements: data.keyAchievements.map((a,j) => j === i ? { ...a, ...p } : a) });
  const certUp = (i:number, p:Partial<CertificationEntry>) => up({ certification: data.certification.map((c,j) => j === i ? { ...c, ...p } : c) });
  const projUp = (i:number, p:Partial<ProjectEntry>) => up({ projects: data.projects.map((p2,j) => j === i ? { ...p2, ...p } : p2) });

  const skillGroups = data.skillGroups ?? [];
  const skillsAreGrouped = skillGroups.length > 0;

  const syncSkillGroups = (groups: SkillGroup[]) => {
    up({ skillGroups: groups, skills: groups.flatMap(g => g.skills) });
  };

  const addSkillEntry = () => {
    if (skillsAreGrouped) {
      const groups = [...skillGroups];
      const activeIdx = groups.findIndex(g => g.id === activeEntry);
      const idx = activeIdx >= 0 ? activeIdx : groups.length - 1;
      groups[idx] = { ...groups[idx], skills: [...groups[idx].skills, 'New Skill'] };
      syncSkillGroups(groups);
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

  const delEntry = (arr:string, id:string) => up({
    [arr]: (data[arr as keyof ResumeData] as { id: string }[]).filter(e => e.id !== id),
  } as Partial<ResumeData>);

  const deleteActive = (arr:string) => {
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
              {data.headerSettings.title && <Editable value={data.header.role} onChange={v => upH({ role: v })} placeholder="The role you are applying for?" className="block text-[11px] text-gray-500 mt-0.5" />}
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
    const showEditor = activeSection === 'summary' && (summaryComposerOpen || !data.summary.trim());

    return (
      <div className={secCls('summary')} onClick={() => clickSection('summary')}>
        <SecHead label={labels.summary} onChange={v => setLabel('summary', v)} />
        {activeSection === 'summary' && <Toolbar onAdd={() => {}} onDelete={() => up({ summary: '' })} onSettings={() => {}} showCal={false} />}

        {showEditor ? (
          <div className="rounded-xl border border-brand-green/40 bg-emerald-50/20 p-3 shadow-sm">
            <textarea
              value={data.summary}
              onChange={(e) => {
                up({ summary: e.target.value });
                setSummaryComposerOpen(true);
              }}
              rows={5}
              placeholder="Write a concise professional summary tailored to the job you're applying for..."
              className="w-full resize-none rounded-md border border-gray-200 bg-white px-2.5 py-2 text-[10px] leading-relaxed text-gray-700 outline-none transition focus:border-brand-green focus:ring-2 focus:ring-brand-green/10"
            />
          </div>
        ) : (
          <div className={`border rounded-md px-3 py-2 min-h-[50px] ${isAtsMode ? 'border-gray-200 bg-gray-50/60' : 'border-brand-green/40 bg-white'}`}>
            <Editable value={data.summary} onChange={v => up({ summary: v })} multiline placeholder="Briefly explain why you're a great fit for the role — tailor this for each job posting." className="block text-[10px] text-gray-600 leading-relaxed w-full" />
          </div>
        )}

        {activeSection === 'summary' && (
          <div className="flex justify-center mt-1">
            <button type="button" onClick={() => setSummaryComposerOpen(true)} className="w-5 h-5 rounded-full border border-gray-300 text-gray-400 flex items-center justify-center hover:border-brand-green hover:text-brand-green transition-colors text-xs">+</button>
          </div>
        )}
      </div>
    );
  };

  const renderExperience = () => (
    <div className={secCls('experience')} onClick={() => clickSection('experience')}>
      <SecHead label={labels.experience} onChange={v => setLabel('experience', v)} />
      {activeSection === 'experience' && (
        <Toolbar
          onAdd={() => up({ experience: [...data.experience, { id: nanoid(), company: 'Company Name', title: 'Title', location: 'Location', datePeriod: 'Date period', bullets: ['Highlight your accomplishments, using numbers if possible.'] }] })}
          onDelete={() => deleteActive('experience')}
          onAddBullet={() => {
            const i = data.experience.findIndex(e => e.id === activeEntry);
            if (i >= 0) {
              const bl = [...data.experience[i].bullets, 'New bullet point'];
              expUp(i, { bullets: bl });
            }
          }}
          onSettings={() => {}}
          hasActiveEntry={!!activeEntry}
          showCal={false}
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
        >
          <div className="flex justify-between items-baseline gap-2">
            <Editable value={exp.company} onChange={v => expUp(i, { company: v })} placeholder="Company Name" showFocusLine className="text-[11px] font-bold text-gray-800 flex-1 min-w-0" />
            <Editable value={exp.location} onChange={v => expUp(i, { location: v })} placeholder="Location" showFocusLine className="text-[10px] text-gray-500 shrink-0 text-right" />
          </div>
          <div className="flex justify-between items-baseline gap-2">
            <Editable value={exp.title} onChange={v => expUp(i, { title: v })} placeholder="Title" showFocusLine className="text-[10px] text-brand-green font-semibold flex-1 min-w-0" />
            <DatePeriodField
              value={exp.datePeriod}
              onChange={v => expUp(i, { datePeriod: v })}
              pickerOpen={datePickerId === exp.id}
              onOpenPicker={() => openDatePicker(exp.id)}
              onClosePicker={closeDatePicker}
              onConfirm={v => expUp(i, { datePeriod: v })}
            />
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
          onDelete={() => deleteActive('education')}
          onSettings={() => {}}
          hasActiveEntry={!!activeEntry}
          showCal={false}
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
        >
          <div className="flex justify-between items-baseline gap-2">
            <Editable value={edu.school} onChange={v => eduUp(i, { school: v })} placeholder="School or University" showFocusLine className="text-[11px] text-gray-700 flex-1 min-w-0" />
            <Editable value={edu.location} onChange={v => eduUp(i, { location: v })} placeholder="Location" showFocusLine className="text-[10px] text-gray-500 shrink-0 text-right" />
          </div>
          <div className="flex justify-between items-baseline gap-2">
            <Editable value={edu.degree} onChange={v => eduUp(i, { degree: v })} placeholder="Degree and Field of Study" showFocusLine className="text-[10px] text-brand-green font-semibold flex-1 min-w-0" />
            <DatePeriodField
              value={edu.datePeriod}
              onChange={v => eduUp(i, { datePeriod: v })}
              pickerOpen={datePickerId === edu.id}
              onOpenPicker={() => openDatePicker(edu.id)}
              onClosePicker={closeDatePicker}
              onConfirm={v => eduUp(i, { datePeriod: v })}
            />
          </div>
        </Entry>
      ))}
    </div>
  );

  const renderKeyAchievements = () => (
    <div className={secCls('keyAchievements')} onClick={() => clickSection('keyAchievements')}>
      <SecHead label={labels.keyAchievements} onChange={v => setLabel('keyAchievements', v)} />
      {activeSection === 'keyAchievements' && <Toolbar onAdd={() => up({ keyAchievements: [...data.keyAchievements, { id: nanoid(), title: 'Your Achievement', description: 'Describe what you did and the impact it had.' }] })} onDelete={() => deleteActive('keyAchievements')} onSettings={() => {}} showCal={false} />}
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
          >
            <Editable value={a.title} onChange={v => achUp(i, { title: v })} placeholder="Your Achievement" className="text-[10px] font-bold text-gray-700 block" />
            <Editable value={a.description} onChange={v => achUp(i, { description: v })} multiline placeholder="Describe the impact." className="text-[9px] text-gray-600 block leading-relaxed mt-0.5" />
          </Entry>
        ))}
      </div>
    </div>
  );

  const renderSkills = () => (
    <div className={secCls('skills')} onClick={() => clickSection('skills')}>
      <SecHead label={labels.skills} onChange={v => setLabel('skills', v)} />
      {activeSection === 'skills' && <Toolbar onAdd={() => up({ skills: [...data.skills, 'New Skill'] })} onDelete={() => { const i = data.skills.findIndex((_, idx) => `sk-${idx}` === activeEntry); if (i >= 0) up({ skills: data.skills.filter((_, j) => j !== i) }); }} onSettings={() => {}} showCal={false} />}
      <div className="flex flex-wrap gap-1.5 py-1 px-1">
        {data.skills.map((s, i) => {
          const key = `sk-${i}`;
          const visibleChipControls = activeEntry === key;
          return (
            <div key={key} className="relative">
              <div onClick={e => { e.stopPropagation(); setActiveEntry(key); }} className={`rounded px-2 py-0.5 transition-all border ${activeEntry === key ? 'border-brand-green/70 bg-green-50/40' : 'border-transparent bg-gray-100'}`}>
                <Editable value={s} onChange={v => { const arr = [...data.skills]; arr[i] = v; up({ skills: arr }); }} placeholder="Skill" className="text-[10px] text-gray-700" />
              </div>
              <div className={`absolute -right-2 -top-2 transition-opacity ${visibleChipControls ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
                <div className="pointer-events-auto flex items-center gap-1 bg-white rounded-full border border-gray-200 shadow-sm p-1">
                  <button type="button" onClick={e => { e.stopPropagation(); moveEntryByIndex('skills', i, -1); }} title="Move up" className="text-xs text-gray-600 hover:text-gray-800 px-1">↑</button>
                  <button type="button" onClick={e => { e.stopPropagation(); moveEntryByIndex('skills', i, 1); }} title="Move down" className="text-xs text-gray-600 hover:text-gray-800 px-1">↓</button>
                  <button type="button" onClick={e => { e.stopPropagation(); deleteEntryByIndex('skills', i); }} title="Delete" className="text-xs text-red-500 hover:text-red-600 px-1">✕</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderCertification = () => (
    <div className={secCls('certification')} onClick={() => clickSection('certification')}>
      <SecHead label={labels.certification} onChange={v => setLabel('certification', v)} />
      {activeSection === 'certification' && <Toolbar onAdd={() => up({ certification: [...data.certification, { id: nanoid(), courseTitle: 'Course Title', institution: 'Which institution provided the course?' }] })} onDelete={() => deleteActive('certification')} onSettings={() => {}} showCal={false} />}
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
          onDelete={() => deleteActive('projects')}
          onSettings={() => {}}
          showCal={false}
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
        >
          <div className="flex justify-between items-baseline gap-2">
            <Editable value={p.name} onChange={v => projUp(i, { name: v })} placeholder="Project Name" className="text-[11px] text-gray-700 flex-1 min-w-0" />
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
          <div className="flex gap-1 mt-0.5 items-start"><span className="text-[10px] text-gray-500 shrink-0 mt-px">•</span><Editable value={p.outcome} onChange={v => projUp(i, { outcome: v })} multiline placeholder="What was a successful outcome?" className="text-[10px] text-gray-600 flex-1 leading-relaxed" /></div>
        </Entry>
      ))}
    </div>
  );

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
    if (sectionId === 'summary') {
      setSummaryComposerOpen(true);
    } else {
      setSummaryComposerOpen(false);
    }
    setActiveEntry(null);
  };

  const addEntryForSection = (sectionId: string) => {
    switch (sectionId) {
      case 'summary':
        onSectionClick('summary');
        setSummaryComposerOpen(true);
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
      default:
        // Custom sections are not structured — append a placeholder to summary instead
        up({ summary: data.summary + '\n\n[New content]' });
        break;
    }
  };

  const standardSectionIds = ['header', 'summary', 'experience', 'education', 'keyAchievements', 'skills', 'certification', 'projects'];

  const handleAddSpecificSection = (targetId: string, index: number) => {
    if (targetId === 'summary') {
      if (!sectionOrder.includes('summary')) {
        addSectionAtIndex('summary', index);
      } else {
        onSectionClick('summary');
        setSummaryComposerOpen(true);
      }
      return;
    }

    if (!sectionOrder.includes(targetId)) {
      addSectionAtIndex(targetId, index);
      return;
    }

    onSectionClick(targetId);
    setSummaryComposerOpen(false);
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

  const renderSectionActionBar = (sectionId: string) => {
    const index = sectionOrder.indexOf(sectionId);
    const isRequired = REQUIRED_SECTION_IDS.has(sectionId);
    const showControls = hoveredSection === sectionId || activeSection === sectionId;

    return (
      <div
        className={`pointer-events-none absolute -top-3 right-2 z-20 transition-all duration-200 ${showControls ? 'opacity-100' : 'opacity-0'}`}
        onMouseEnter={() => setHoveredSection(sectionId)}
        onMouseLeave={() => setHoveredSection(prev => prev === sectionId ? null : prev)}
      >
        <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-gray-200 bg-white/95 px-1.5 py-1 shadow-lg backdrop-blur-sm">
          <button
            type="button"
            title="Move section up"
            onClick={(e) => { e.stopPropagation(); moveSection(sectionId, -1); }}
            disabled={index <= 0}
            className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
          >
            ↑
          </button>
          <button
            type="button"
            title="Move section down"
            onClick={(e) => { e.stopPropagation(); moveSection(sectionId, 1); }}
            disabled={index >= sectionOrder.length - 1}
            className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-30"
          >
            ↓
          </button>
          {!isRequired && (
            <button
              type="button"
              title="Delete section"
              onClick={(e) => { e.stopPropagation(); removeSection(sectionId); }}
              className="flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold text-red-500 transition hover:bg-red-50"
            >
              ×
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white shadow-xl w-full" style={{ minHeight: '1100px' }}>
      <div className="px-10 pt-12 pb-8">
        {sectionOrder.map((id, idx) => {
          const render = renderers[id];
          const summaryIndex = sectionOrder.indexOf('summary');
          const shouldShowDivider = summaryIndex >= 0 ? idx >= summaryIndex && idx < sectionOrder.length - 1 : false;
          const nextSectionId = shouldShowDivider ? sectionOrder[idx + 1] : null;
          const nextSectionLabel = nextSectionId ? getSectionLabel(nextSectionId) : 'Section';

          return (
            <React.Fragment key={id}>
              <div
                className="group relative"
                onMouseEnter={() => setHoveredSection(id)}
                onMouseLeave={() => setHoveredSection(prev => prev === id ? null : prev)}
              >
                {renderSectionActionBar(id)}
                {render ? <div>{render()}</div> : (
                  <div className={secCls(id)} onClick={() => clickSection(id)}>
                    <SecHead label={labels[id] || 'New Section'} onChange={v => setLabel(id, v)} />
                    {activeSection === id && <Toolbar onAdd={() => {}} onDelete={() => {}} onSettings={() => {}} showCal={false} />}
                    <p className="text-[10px] text-gray-400 text-center py-2">Click &quot;+ Entry&quot; to add content</p>
                  </div>
                )}
              </div>
              {shouldShowDivider && nextSectionId && (
                <SectionDivider
                  nextSectionLabel={nextSectionLabel}
                  onAddSection={handleAddSection}
                  onAddNextSection={() => handleAddSpecificSection(nextSectionId, idx)}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
      <div className="border-t border-gray-100 px-10 py-3 flex justify-between">
        <span className="text-[9px] text-gray-400">www.aynemra.com</span>
        <span className="text-[9px] text-gray-400">Powered by Aynemra</span>
      </div>
    </div>
  );
}
