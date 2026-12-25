'use client';
import React, { useRef, useState, useCallback } from 'react';
import { T1ResumeData, T1DesignSettings } from '../types';
import { EdDark } from './Primitives';
import { ContactSection, SkillsSection, LanguagesSection, HobbiesSection, SidebarCustomSection } from './SidebarSections';
import { SummarySection, ExperienceSection, EducationSection, CustomSectionBlock, KeyAchievementsSection, CertificationSection, SignatureTraceBlock } from './MainSections';
import SectionDivider from './SectionDivider';
import T1HeaderSettingsPanel from './T1HeaderSettingsPanel';
import { SettingsIcon } from './Primitives';
import { A4_H } from '../a4';

interface Props {
  data: T1ResumeData;
  onChange: (d: T1ResumeData) => void;
  designSettings: T1DesignSettings;
  isPreviewMode?: boolean;
  onOpenAddSection?: (afterIdx: number, target?: 'main' | 'sidebar') => void;
  newAddedSectionId?: string | null;
  isDragActive?: boolean;
  onDropSection?: (payload: { type: string; label: string }, target: 'main' | 'sidebar', afterIdx?: number | null) => void;
}

export default function ResumeCanvasT1({
  data, onChange, designSettings, isPreviewMode = false, onOpenAddSection, newAddedSectionId,
  isDragActive = false, onDropSection,
}: Props) {
  const [manuallyActiveSection, setManuallyActiveSection] = useState<string | null>(null);

  const activeSection = newAddedSectionId ?? manuallyActiveSection;
  const sidebarColRef = useRef<HTMLDivElement>(null);
  const mainColRef = useRef<HTMLDivElement>(null);
  const [isSidebarDropOver, setIsSidebarDropOver] = useState(false);
  const [isMainDropOver, setIsMainDropOver] = useState(false);
  const [activeEntry, setActiveEntry] = useState<string | null>(null);

  // React.useEffect(() => {
  //   if (newAddedSectionId) {
  //     setManuallyActiveSection(newAddedSectionId);
  //   }
  // }, [newAddedSectionId]);
  const [showHdrSettings, setShowHdrSettings] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);
  const { sidebarColor, accentColor, fontFamily, fontSize } = designSettings;

  const up = useCallback(
    (patch: Partial<T1ResumeData>) => onChange({ ...data, ...patch }),
    [data, onChange]
  );
  const setLabel = (id: string, v: string) =>
    up({ sectionLabels: { ...data.sectionLabels, [id]: v } });
  const getLabel = (id: string, fallback: string) =>
    data.sectionLabels?.[id] ?? fallback;

  const fontScale = fontSize === 1 ? 0.9 : fontSize === 3 ? 1.1 : 1;

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () =>
      up({ photoUrl: typeof reader.result === 'string' ? reader.result : null });
    reader.readAsDataURL(file); e.target.value = '';
  };

  const moveMainSection = (id: string, dir: -1 | 1) => {
    const idx = data.mainSections.indexOf(id);
    const to = idx + dir;
    if (to < 0 || to >= data.mainSections.length) return;
    const next = [...data.mainSections];
    [next[idx], next[to]] = [next[to], next[idx]];
    up({ mainSections: next });
  };

  const removeMainSection = (id: string) => {
    up({
      mainSections: data.mainSections.filter(s => s !== id),
      customSections: data.customSections.filter(s => s.id !== id),
    });
    if (activeSection === id) setManuallyActiveSection(null);
  };

  const openAddSection = (afterIdx: number) => {
    if (onOpenAddSection) onOpenAddSection(afterIdx, 'main');
  };

  const getSectionLabel = (id: string) => {
    if (data.sectionLabels?.[id]) return data.sectionLabels[id];
    const cs = data.customSections.find(s => s.id === id);
    if (cs) return cs.label;
    return id.charAt(0).toUpperCase() + id.slice(1);
  };

  const renderMainSection = (id: string, idx: number) => {
    const isFirst = idx === 0;
    const isLast = idx === data.mainSections.length - 1;
    const shared = { isFirst, isLast, accentColor, isPreview: isPreviewMode };

    if (id === 'summary') return (
      <SummarySection key={id}
        value={data.summary} onChange={v => up({ summary: v })}
        label={getSectionLabel('summary')} onLabelChange={v => setLabel('summary', v)}
        activeSection={activeSection === id}
        onActivateSection={() => { setManuallyActiveSection(id); setActiveEntry(null); }}
        onMoveSection={d => moveMainSection(id, d)} onDelete={() => removeMainSection(id)}
        {...shared} />
    );
    if (id === 'experience') return (
      <ExperienceSection key={id}
        entries={data.experience} onChange={e => up({ experience: e })}
        label={getSectionLabel('experience')} onLabelChange={v => setLabel('experience', v)}
        activeSection={activeSection === id} onActivateSection={() => setManuallyActiveSection(id)}
        activeEntry={activeEntry} onActivateEntry={setActiveEntry}
        onDelete={() => removeMainSection(id)} onMoveSection={d => moveMainSection(id, d)}
        {...shared} />
    );
    if (id === 'education') return (
      <EducationSection key={id}
        entries={data.education} onChange={e => up({ education: e })}
        label={getSectionLabel('education')} onLabelChange={v => setLabel('education', v)}
        activeSection={activeSection === id} onActivateSection={() => setManuallyActiveSection(id)}
        activeEntry={activeEntry} onActivateEntry={setActiveEntry}
        onDelete={() => removeMainSection(id)} onMoveSection={d => moveMainSection(id, d)}
        {...shared} />
    );
    if (id === 'keyAchievements') return (
      <KeyAchievementsSection key={id}
        entries={data.keyAchievements} onChange={e => up({ keyAchievements: e })}
        label={getSectionLabel('keyAchievements')} onLabelChange={v => setLabel('keyAchievements', v)}
        activeSection={activeSection === id} onActivateSection={() => setManuallyActiveSection(id)}
        activeEntry={activeEntry} onActivateEntry={setActiveEntry}
        onDelete={() => removeMainSection(id)} onMoveSection={d => moveMainSection(id, d)}
        {...shared} />
    );
    if (id === 'certification') return (
      <CertificationSection key={id}
        entries={data.certification} onChange={e => up({ certification: e })}
        label={getSectionLabel('certification')} onLabelChange={v => setLabel('certification', v)}
        activeSection={activeSection === id} onActivateSection={() => setManuallyActiveSection(id)}
        activeEntry={activeEntry} onActivateEntry={setActiveEntry}
        onDelete={() => removeMainSection(id)} onMoveSection={d => moveMainSection(id, d)}
        {...shared} />
    );
    const cs = data.customSections.find(s => s.id === id);
    if (!cs) return null;
    if (cs.id.includes('signature')) {
      if (isPreviewMode) return null;
      return (
        <div key={id} className="relative h-0 z-20">
          <div className="absolute right-0 -top-3">
            <SignatureTraceBlock
              section={cs} onDelete={() => removeMainSection(id)} onMoveSection={d => moveMainSection(id, d)}
              activeSection={activeSection === id} onActivateSection={() => setManuallyActiveSection(id)}
              {...shared} />
          </div>
        </div>
      );
    }
    return (
      <CustomSectionBlock key={id}
        section={cs} onChange={s => up({ customSections: data.customSections.map(x => x.id === id ? s : x) })}
        activeSection={activeSection === id} onActivateSection={() => setManuallyActiveSection(id)}
        activeEntry={activeEntry} onActivateEntry={setActiveEntry}
        onDelete={() => removeMainSection(id)} onMoveSection={d => moveMainSection(id, d)}
        {...shared} />
    );
  };

  const scale = designSettings.pageMargins / 3;
  const secSpacingMap: Record<number, string> = {
    1: '16px', 2: '24px', 3: '32px', 4: '40px', 5: '48px',
  };

  return (
    <div
      className="t1-canvas-container flex flex-col"
      style={{
        width: 794,
        minHeight: A4_H,
        position: 'relative',
        overflow: 'visible',
        '--theme-color': accentColor,
        '--theme-color-10': `${accentColor}1a`,
        '--theme-color-30': `${accentColor}4d`,
        '--theme-color-60': `${accentColor}99`,
        '--section-spacing': secSpacingMap[designSettings.sectionSpacing] || '16px',
        '--font-scale': fontScale.toString(),
      } as React.CSSProperties}
    >
      <style>{`
        .t1-inner-canvas .sec-wrapper { margin-bottom: var(--section-spacing); }
        .t1-inner-canvas .text-brand-green { color: var(--theme-color) !important; }
        .t1-inner-canvas .bg-brand-green { background-color: var(--theme-color) !important; }
        .t1-inner-canvas .border-brand-green { border-color: var(--theme-color) !important; }
        .t1-inner-canvas .border-brand-green\\/30 { border-color: var(--theme-color-30) !important; }
        .t1-inner-canvas .border-brand-green\\/60 { border-color: var(--theme-color-60) !important; }
        .t1-inner-canvas .bg-green-50\\/10 { background-color: var(--theme-color-10) !important; }
        .t1-inner-canvas .bg-green-50\\/30 { background-color: var(--theme-color-10) !important; }
        .t1-inner-canvas .bg-green-50\\/40 { background-color: var(--theme-color-10) !important; }
        .t1-inner-canvas .hover\\:bg-brand-green-hover:hover { background-color: var(--theme-color-60) !important; }
        ${designSettings.lineHeight !== 2 ? `.t1-inner-canvas * { line-height: ${designSettings.lineHeight === 1 ? '1.3' : '1.7'} !important; }` : ''}
        .t1-inner-canvas [class~="text-[9px]"]  { font-size: calc(10px * var(--font-scale)) !important; }
        .t1-inner-canvas [class~="text-[10px]"] { font-size: calc(12px * var(--font-scale)) !important; }
        .t1-inner-canvas [class~="text-[11px]"] { font-size: calc(12px * var(--font-scale)) !important; }
        .t1-inner-canvas [class~="text-[12px]"] { font-size: calc(12px * var(--font-scale)) !important; }
        .t1-inner-canvas [class~="text-[13px]"] { font-size: calc(13px * var(--font-scale)) !important; }
        .t1-inner-canvas [class~="text-[14px]"] { font-size: calc(14px * var(--font-scale)) !important; }
        .t1-inner-canvas [class~="text-[15px]"] { font-size: calc(15px * var(--font-scale)) !important; }
        .t1-inner-canvas [class~="text-[22px]"] { font-size: calc(22px * var(--font-scale)) !important; }
        .t1-inner-canvas [data-page-breakable] {
          break-inside: avoid;
          page-break-inside: avoid;
        }
        .t1-inner-canvas :has([data-picker-open="true"]) {
          z-index: 60 !important;
        }
        .t1-inner-canvas [data-picker-open="true"] {
          z-index: 100 !important;
        }
      `}</style>
      <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />

      <div
        className="t1-inner-canvas flex-1 w-full shadow-xl flex flex-col relative bg-white"
        style={{
          width: 794,
          minHeight: A4_H,
          fontFamily: `"${fontFamily}", sans-serif`,
        }}
        onClick={() => { setManuallyActiveSection(null); setActiveEntry(null); }}
      >
        <div
          className="flex flex-1 relative items-stretch"
          style={{
            backgroundImage: designSettings.backgroundPattern !== 'none'
              ? `url('/patterns/${designSettings.backgroundPattern}.svg')` : 'none',
            backgroundSize: '100% auto',
            backgroundRepeat: 'repeat-y',
          }}
        >
          <div
            ref={sidebarColRef}
            data-col="sidebar"
            className="w-[220px] shrink-0 flex flex-col relative transition-all"
            style={{
              backgroundColor: sidebarColor,
              paddingTop: `${32 * scale}px`,
              paddingBottom: `${32 * scale}px`,
              paddingLeft: `${20 * scale}px`,
              paddingRight: `${20 * scale}px`,
            }}
            onDragOver={(e) => {
              if (!isDragActive || !e.dataTransfer.types.includes('application/x-t1-section')) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
              if (!isSidebarDropOver) setIsSidebarDropOver(true);
            }}
            onDragLeave={(e) => {
              if (sidebarColRef.current && !sidebarColRef.current.contains(e.relatedTarget as Node)) {
                setIsSidebarDropOver(false);
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsSidebarDropOver(false);
              const raw = e.dataTransfer.getData('application/x-t1-section');
              if (!raw) return;
              try {
                const payload = JSON.parse(raw);
                onDropSection?.(payload, 'sidebar', null);
              } catch { }
            }}
          >
            {/* Sidebar Column Drop Overlay */}
            {isDragActive && !isPreviewMode && (
              <div
                className={`absolute inset-0 pointer-events-none transition-all duration-150 z-30 ${isSidebarDropOver
                  ? 'border-2 border-dashed border-sky-400 bg-sky-500/15'
                  : 'border border-dashed border-white/20'
                  }`}
              >
                {isSidebarDropOver && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="px-3 py-1.5 rounded-full bg-sky-500 text-white text-[11px] font-bold shadow-lg">
                      Drop → Sidebar Column
                    </span>
                  </div>
                )}
              </div>
            )}
            {!isPreviewMode && (
              <div className="absolute top-4 left-4 z-10">
                <button
                  type="button"
                  onMouseDown={e => { e.preventDefault(); setShowHdrSettings(v => !v); }}
                  className="w-7 h-7 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition-colors"
                >
                  <SettingsIcon />
                </button>
                {showHdrSettings && (
                  <T1HeaderSettingsPanel
                    settings={data.headerSettings}
                    onChange={(k, v) => up({ headerSettings: { ...data.headerSettings, [k]: v } })}
                    onClose={() => setShowHdrSettings(false)}
                  />
                )}
              </div>
            )}

            {data.headerSettings.photo && (
              <div className="flex justify-center mb-5 mt-4">
                <div
                  className={`w-24 h-24 rounded-full overflow-hidden border-4 border-white/20 flex items-center justify-center ${!isPreviewMode ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
                  onClick={() => !isPreviewMode && photoRef.current?.click()}
                >
                  {data.photoUrl
                    ? <img src={data.photoUrl} alt="Profile" className="w-full h-full object-cover" />
                    : <div className="w-full h-full flex items-center justify-center bg-white/10 text-white/50 text-[9px] text-center leading-tight px-2">
                      {isPreviewMode ? '' : 'Click to\nadd photo'}
                    </div>}
                </div>
              </div>
            )}

            {(data.headerSettings.name || data.headerSettings.role) && (
              <div className="text-center mb-6 mt-4">
                {data.headerSettings.name && (
                  <EdDark
                    value={data.name} onChange={v => up({ name: v })} placeholder="YOUR NAME"
                    className="text-[15px] font-black text-white uppercase tracking-widest block"
                  />
                )}
                {data.headerSettings.role && (
                  <EdDark
                    value={data.role} onChange={v => up({ role: v })} placeholder="Your Role"
                    className="text-[12px] text-white/75 uppercase tracking-wider mt-1 block"
                  />
                )}
              </div>
            )}

            {['contact', ...(data.sidebarSections || ['skills', 'languages', 'hobbies'])].map((secId, idx) => {
              let content = null;
              if (secId === 'contact') {
                content = (
                  <ContactSection
                    fields={data.contactFields} onChange={f => up({ contactFields: f })}
                    label={getLabel('contact', 'Contact')} onLabelChange={v => setLabel('contact', v)}
                    isPreview={isPreviewMode}
                  />
                );
              } else if (secId === 'skills') {
                content = (
                  <SkillsSection
                    skills={data.skills} onChange={s => up({ skills: s })}
                    label={getLabel('skills', 'Skills')} onLabelChange={v => setLabel('skills', v)}
                    accentColor={accentColor} isPreview={isPreviewMode}
                    onDelete={() => up({ sidebarSections: (data.sidebarSections || []).filter(x => x !== 'skills') })}
                  />
                );
              } else if (secId === 'languages') {
                content = (
                  <LanguagesSection
                    languages={data.languages} onChange={l => up({ languages: l })}
                    label={getLabel('languages', 'Languages')} onLabelChange={v => setLabel('languages', v)}
                    accentColor={accentColor} isPreview={isPreviewMode}
                    onDelete={() => up({ sidebarSections: (data.sidebarSections || []).filter(x => x !== 'languages') })}
                  />
                );
              } else if (secId === 'hobbies') {
                content = (
                  <HobbiesSection
                    hobbies={data.hobbies} onChange={h => up({ hobbies: h })}
                    label={getLabel('hobbies', 'Hobbies')} onLabelChange={v => setLabel('hobbies', v)}
                    isPreview={isPreviewMode}
                    onDelete={() => up({ sidebarSections: (data.sidebarSections || []).filter(x => x !== 'hobbies') })}
                  />
                );
              } else if (secId.startsWith('custom-') && (!secId.includes('signature') || !isPreviewMode)) {
                const customSec = data.customSections.find(s => s.id === secId);
                if (customSec) {
                  if (customSec.id.includes('signature')) {
                    content = (
                      <div className="relative h-0 z-20">
                        <div className="absolute right-0 -top-3">
                          <SignatureTraceBlock
                            key={customSec.id}
                            section={customSec}
                            isSidebar
                            activeSection={activeSection === customSec.id}
                            onActivateSection={() => setManuallyActiveSection(customSec.id)}
                            onDelete={() => up({ sidebarSections: (data.sidebarSections || []).filter(x => x !== customSec.id) })}
                            onMoveSection={d => {
                              const arr = [...(data.sidebarSections || [])];
                              const idx = arr.indexOf(customSec.id);
                              if (idx === -1) return;
                              const newIdx = idx + d;
                              if (newIdx < 0 || newIdx >= arr.length) return;
                              const temp = arr[idx];
                              arr[idx] = arr[newIdx];
                              arr[newIdx] = temp;
                              up({ sidebarSections: arr });
                            }}
                            isFirst={idx === 0}
                            isLast={idx === (data.sidebarSections?.length || 0) - 1}
                            accentColor={designSettings.accentColor}
                          />
                        </div>
                      </div>
                    );
                  } else {
                    content = (
                      <SidebarCustomSection
                        section={customSec}
                        onChange={s => up({ customSections: data.customSections.map(x => x.id === s.id ? s : x) })}
                        isPreview={isPreviewMode}
                        onDelete={() => up({ sidebarSections: (data.sidebarSections || []).filter(x => x !== secId) })}
                      />
                    );
                  }
                }
              }

              if (!content) return null;

              return (
                <React.Fragment key={secId}>
                  {content}
                  {!isPreviewMode && (
                    <div className="w-full flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity">
                      <SectionDivider
                        theme="dark"
                        align="left"
                        buttonLabel="Add Left Section"
                        nextSectionLabel="Sidebar Section"
                        onAddSection={() => onOpenAddSection?.(idx - 1, 'sidebar')}
                        onAddNextSection={() => { }}
                        pageMarginLeft={20 * scale}
                        accentColor={designSettings.accentColor}
                        sidebarColor={sidebarColor}
                        isDragActive={isDragActive}
                        onDropHere={(payload) => onDropSection?.(payload, 'sidebar', idx - 1)}
                      />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          <div
            ref={mainColRef}
            data-col="main"
            className="flex-1 bg-white/95 flex flex-col relative transition-all"
            style={{
              paddingTop: `${32 * scale}px`,
              paddingBottom: `${32 * scale}px`,
              paddingLeft: `${28 * scale}px`,
              paddingRight: `${28 * scale}px`,
            }}
            onClick={e => e.stopPropagation()}
            onDragOver={(e) => {
              if (!isDragActive || !e.dataTransfer.types.includes('application/x-t1-section')) return;
              e.preventDefault();
              e.dataTransfer.dropEffect = 'copy';
              if (!isMainDropOver) setIsMainDropOver(true);
            }}
            onDragLeave={(e) => {
              if (mainColRef.current && !mainColRef.current.contains(e.relatedTarget as Node)) {
                setIsMainDropOver(false);
              }
            }}
            onDrop={(e) => {
              e.preventDefault();
              setIsMainDropOver(false);
              const raw = e.dataTransfer.getData('application/x-t1-section');
              if (!raw) return;
              try {
                const payload = JSON.parse(raw);
                onDropSection?.(payload, 'main', null);
              } catch { }
            }}
          >
            {/* Main Column Drop Overlay */}
            {isDragActive && !isPreviewMode && (
              <div
                className={`absolute inset-0 pointer-events-none transition-all duration-150 z-30 ${isMainDropOver
                  ? 'border-2 border-dashed bg-emerald-500/10'
                  : 'border border-dashed border-gray-300'
                  }`}
                style={isMainDropOver ? { borderColor: accentColor, backgroundColor: `${accentColor}15` } : {}}
              >
                {isMainDropOver && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span
                      className="px-3 py-1.5 rounded-full text-white text-[11px] font-bold shadow-lg"
                      style={{ backgroundColor: accentColor }}
                    >
                      Drop → Main Column
                    </span>
                  </div>
                )}
              </div>
            )}
            {data.mainSections.map((id, idx) => {
              const nextId = data.mainSections[idx + 1];
              const nextLabel = nextId ? getSectionLabel(nextId) : 'Section';
              const showDivider = !isPreviewMode && idx < data.mainSections.length - 1;
              return (
                <React.Fragment key={id}>
                  {renderMainSection(id, idx)}
                  {showDivider && (
                    <SectionDivider
                      theme="light"
                      align="right"
                      buttonLabel="Add Main Section"
                      nextSectionLabel={nextLabel}
                      onAddSection={() => openAddSection(idx)}
                      onAddNextSection={() => setManuallyActiveSection(nextId)}
                      pageMarginRight={28 * scale}
                      accentColor={designSettings.accentColor}
                      isDragActive={isDragActive}
                      onDropHere={(payload) => onDropSection?.(payload, 'main', idx)}
                    />
                  )}
                </React.Fragment>
              );
            })}
            {!isPreviewMode && (
              <SectionDivider
                theme="light"
                align="right"
                buttonLabel="Add Main Section"
                nextSectionLabel="New Section"
                onAddSection={() => openAddSection(data.mainSections.length - 1)}
                onAddNextSection={() => openAddSection(data.mainSections.length - 1)}
                pageMarginRight={28 * scale}
                accentColor={designSettings.accentColor}
                isDragActive={isDragActive}
                onDropHere={(payload) => onDropSection?.(payload, 'main', data.mainSections.length - 1)}
              />
            )}
            {designSettings.signatureUrl && (
              <div className="mt-12 flex justify-end">
                <div className="flex flex-col items-center">
                  <img src={designSettings.signatureUrl} alt="Signature" className="h-16 object-contain mix-blend-multiply" />
                  <div className="w-48 h-px bg-gray-300 mt-1 mb-2" />
                  <span className="text-[12px] text-gray-500 font-medium">Signature</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {designSettings.showBranding && (
          <div className="flex items-stretch mt-auto" style={{ height: 32, flexShrink: 0 }}>
            {/* Left column — explicit sidebar background so white text is always readable */}
            <div
              style={{
                width: 220,
                flexShrink: 0,
                backgroundColor: sidebarColor,
                display: 'flex',
                alignItems: 'center',
                paddingLeft: 16,
              }}
            >
              <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.55)', fontFamily: 'inherit', fontWeight: 500 }}>
                www.aynemra.site
              </span>
            </div>
            {/* Right column — white content area */}
            <div
              style={{
                flex: 1,
                backgroundColor: '#ffffff',
                borderTop: '1px solid #e5e7eb',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'flex-end',
                paddingRight: 24,
              }}
            >
              <span style={{ fontSize: 9, color: '#a0a0a0', fontFamily: 'inherit', fontWeight: 500, letterSpacing: '0.05em' }}>
                POWERED BY AYNEMRA
              </span>
            </div>
          </div>
        )}
        {/* Render Floating Signatures */}
        {isPreviewMode && data.customSections?.filter(s => s.id.includes('signature')).map(sig => {
          const entry = sig.entries[0];
          if (!entry) return null;
          let meta;
          try { meta = JSON.parse(entry.datePeriod || '{}'); } catch (e) { meta = {}; }

          const isImage = !!entry.bullets?.[0];
          const content = isImage ? entry.bullets[0] : entry.title;
          const font = entry.subtitle || 'font-dancing';
          const pos = {
            x: meta.pos?.x ?? 300,
            y: meta.pos?.y ?? 500,
            w: meta.pos?.w ?? 200,
            h: meta.pos?.h ?? 100
          };

          const isOverSidebar = (pos.x + pos.w / 2) < 220;

          return (
            <div key={sig.id} className="absolute z-[100] transition-all" style={{ left: pos.x, top: pos.y, width: pos.w, height: pos.h }}>
              <div className="w-full h-full relative group/sig">
                {isImage && content ? (
                  <div className="absolute inset-0 flex items-center justify-center p-[5%]">
                    <img src={content} alt="Signature" className={`w-full h-full object-contain pointer-events-none ${isOverSidebar ? 'brightness-0 invert opacity-90' : 'mix-blend-multiply'}`} />
                  </div>
                ) : content ? (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span style={{ fontFamily: font === 'font-pacifico' ? '"Pacifico", cursive' : font === 'font-caveat' ? '"Caveat", cursive' : font === 'font-satisfy' ? '"Satisfy", cursive' : '"Dancing Script", cursive', fontSize: `${Math.max(4, Math.min(pos.h * 0.7, (pos.w * 1.5) / (content.length || 1)))}px` }} className={`${isOverSidebar ? 'text-white/90' : 'text-[#18181b]'} whitespace-nowrap text-center leading-none`}>
                      {content}
                    </span>
                  </div>
                ) : null}
                {!isPreviewMode && (
                  <button
                    onClick={() => {
                      const newCs = data.customSections.filter(s => s.id !== sig.id);
                      const newMain = data.mainSections.filter(id => id !== sig.id);
                      const newSide = (data.sidebarSections || []).filter(id => id !== sig.id);
                      up({ customSections: newCs, mainSections: newMain, sidebarSections: newSide });
                    }}
                    className="absolute -top-3 -right-3 w-6 h-6 bg-red-500 rounded-full text-white flex items-center justify-center opacity-0 group-hover/sig:opacity-100 transition-opacity shadow-sm z-10"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}