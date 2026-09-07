'use client';
import React, { useRef, useState, useCallback, useEffect } from 'react';
import { nanoid } from 'nanoid';
import { T1ResumeData, T1DesignSettings, CustomSection } from '../types';
import { EdDark } from './Primitives';
import { ContactSection, SkillsSection, LanguagesSection, HobbiesSection } from './SidebarSections';
import { SummarySection, ExperienceSection, EducationSection, CustomSectionBlock, KeyAchievementsSection, CertificationSection } from './MainSections';
import SectionDivider from '../../template-3/components/SectionDivider';


import T1HeaderSettingsPanel from './T1HeaderSettingsPanel';
import { SettingsIcon } from './Primitives';

// ─── Props ────────────────────────────────────────────────────────────────────
interface Props {
  data: T1ResumeData;
  onChange: (d: T1ResumeData) => void;
  designSettings: T1DesignSettings;
  isPreviewMode?: boolean;
  onOpenAddSection?: (afterIdx: number) => void;
}

// ─── Main Canvas ──────────────────────────────────────────────────────────────
export default function ResumeCanvasT1({ data, onChange, designSettings, isPreviewMode = false, onOpenAddSection }: Props) {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [activeEntry, setActiveEntry] = useState<string | null>(null);
  const [showHdrSettings, setShowHdrSettings] = useState(false);
  const photoRef = useRef<HTMLInputElement>(null);
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const { sidebarColor, accentColor, fontFamily, fontSize } = designSettings;

  const up = useCallback((patch: Partial<T1ResumeData>) => onChange({ ...data, ...patch }), [data, onChange]);
  const setLabel = (id: string, v: string) => up({ sectionLabels: { ...data.sectionLabels, [id]: v } });
  const getLabel = (id: string, fallback: string) => data.sectionLabels?.[id] ?? fallback;
  const fontScale = fontSize === 1 ? 0.9 : fontSize === 3 ? 1.1 : 1;

  // Sync outer wrapper height = inner natural height × fontScale
  useEffect(() => {
    const inner = innerRef.current;
    const outer = outerRef.current;
    if (!inner || !outer) return;
    const sync = () => {
      outer.style.height = `${inner.offsetHeight * fontScale}px`;
    };
    const ro = new ResizeObserver(sync);
    ro.observe(inner);
    sync();
    return () => ro.disconnect();
  }, [fontScale]);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => up({ photoUrl: typeof reader.result === 'string' ? reader.result : null });
    reader.readAsDataURL(file); e.target.value = '';
  };

  const moveMainSection = (id: string, dir: -1 | 1) => {
    const idx = data.mainSections.indexOf(id);
    const to = idx + dir;
    if (to < 0 || to >= data.mainSections.length) return;
    const next = [...data.mainSections]; [next[idx], next[to]] = [next[to], next[idx]];
    up({ mainSections: next });
  };

  const removeMainSection = (id: string) => {
    up({ mainSections: data.mainSections.filter(s => s !== id), customSections: data.customSections.filter(s => s.id !== id) });
    if (activeSection === id) setActiveSection(null);
  };

  const openAddSection = (afterIdx: number) => {
    if (onOpenAddSection) onOpenAddSection(afterIdx);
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
        activeSection={activeSection === id} onActivateSection={() => { setActiveSection(id); setActiveEntry(null); }}
        onMoveSection={d => moveMainSection(id, d)} onDelete={() => removeMainSection(id)}
        {...shared} />
    );
    if (id === 'experience') return (
      <ExperienceSection key={id}
        entries={data.experience} onChange={e => up({ experience: e })}
        label={getSectionLabel('experience')} onLabelChange={v => setLabel('experience', v)}
        activeSection={activeSection === id} onActivateSection={() => setActiveSection(id)}
        activeEntry={activeEntry} onActivateEntry={setActiveEntry}
        onDelete={() => removeMainSection(id)} onMoveSection={d => moveMainSection(id, d)}
        {...shared} />
    );
    if (id === 'education') return (
      <EducationSection key={id}
        entries={data.education} onChange={e => up({ education: e })}
        label={getSectionLabel('education')} onLabelChange={v => setLabel('education', v)}
        activeSection={activeSection === id} onActivateSection={() => setActiveSection(id)}
        activeEntry={activeEntry} onActivateEntry={setActiveEntry}
        onDelete={() => removeMainSection(id)} onMoveSection={d => moveMainSection(id, d)}
        {...shared} />
    );
    if (id === 'keyAchievements') return (
      <KeyAchievementsSection key={id}
        entries={data.keyAchievements} onChange={e => up({ keyAchievements: e })}
        label={getSectionLabel('keyAchievements')} onLabelChange={v => setLabel('keyAchievements', v)}
        activeSection={activeSection === id} onActivateSection={() => setActiveSection(id)}
        activeEntry={activeEntry} onActivateEntry={setActiveEntry}
        onDelete={() => removeMainSection(id)} onMoveSection={d => moveMainSection(id, d)}
        {...shared} />
    );
    if (id === 'certification') return (
      <CertificationSection key={id}
        entries={data.certification} onChange={e => up({ certification: e })}
        label={getSectionLabel('certification')} onLabelChange={v => setLabel('certification', v)}
        activeSection={activeSection === id} onActivateSection={() => setActiveSection(id)}
        activeEntry={activeEntry} onActivateEntry={setActiveEntry}
        onDelete={() => removeMainSection(id)} onMoveSection={d => moveMainSection(id, d)}
        {...shared} />
    );
    const cs = data.customSections.find(s => s.id === id);
    if (!cs) return null;
    return (
      <CustomSectionBlock key={id}
        section={cs} onChange={s => up({ customSections: data.customSections.map(x => x.id === id ? s : x) })}
        activeSection={activeSection === id} onActivateSection={() => setActiveSection(id)}
        activeEntry={activeEntry} onActivateEntry={setActiveEntry}
        onDelete={() => removeMainSection(id)} onMoveSection={d => moveMainSection(id, d)}
        {...shared} />
    );
  };

  const scale = designSettings.pageMargins / 3;
  const secSpacingMap: Record<number, string> = { 1: '16px', 2: '24px', 3: '32px', 4: '40px', 5: '48px' };
  const A4_H = Math.round(794 * 297 / 210);

  return (
    // Outer wrapper: always 794px wide, height synced to inner × fontScale
    <div
      ref={outerRef}
      className="t1-canvas-container"
      style={{
        width: 794,
        minHeight: A4_H,
        position: 'relative',
        overflow: 'visible',
        '--theme-color': accentColor,
        '--theme-color-10': `${accentColor}1a`,
        '--theme-color-30': `${accentColor}4d`,
        '--theme-color-60': `${accentColor}99`,
        '--section-spacing': secSpacingMap[designSettings.sectionSpacing] || '32px',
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
      `}</style>
      <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />

      {/* Inner canvas: always 794px natural width, scaled by fontScale */}
      <div
        ref={innerRef}
        className="t1-inner-canvas w-full shadow-xl flex flex-col overflow-hidden bg-white"
        style={{
          width: 794,
          minHeight: A4_H,
          transformOrigin: 'top left',
          transform: isPreviewMode ? 'none' : `scale(${fontScale})`,
          fontFamily: `"${fontFamily}", sans-serif`,
        }}
        onClick={() => { setActiveSection(null); setActiveEntry(null); }}
      >

      <div className="flex flex-1 relative" style={{
        backgroundImage: designSettings.backgroundPattern !== 'none' ? `url('/patterns/${designSettings.backgroundPattern}.svg')` : 'none',
        backgroundSize: '100% auto',
        backgroundRepeat: 'repeat-y',
      }}>

        {/* ── SIDEBAR ── */}
        <div className="w-[220px] shrink-0 flex flex-col relative" style={{ backgroundColor: sidebarColor, paddingTop: `${32 * scale}px`, paddingBottom: `${32 * scale}px`, paddingLeft: `${20 * scale}px`, paddingRight: `${20 * scale}px` }}>
        
        {/* Settings Button */}
        {!isPreviewMode && (
          <div className="absolute top-4 left-4 z-10">
            <button type="button" onMouseDown={e => { e.preventDefault(); setShowHdrSettings(v => !v); }}
              className="w-7 h-7 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition-colors">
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

        {/* Photo */}
        {data.headerSettings.photo && (
          <div className="flex justify-center mb-5 mt-4">
            <div className={`w-24 h-24 rounded-full overflow-hidden border-4 border-white/20 flex items-center justify-center ${!isPreviewMode ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
              onClick={() => !isPreviewMode && photoRef.current?.click()}>
              {data.photoUrl
                ? <img src={data.photoUrl} alt="Profile" className="w-full h-full object-cover" />
                : <div className="w-full h-full flex items-center justify-center bg-white/10 text-white/50 text-[9px] text-center leading-tight px-2">{isPreviewMode ? '' : 'Click to\nadd photo'}</div>
              }
            </div>
          </div>
        )}

        {/* Name + Role */}
        {(data.headerSettings.name || data.headerSettings.role) && (
          <div className="text-center mb-6 mt-4">
            {data.headerSettings.name && (
              <EdDark value={data.name} onChange={v => up({ name: v })} placeholder="YOUR NAME"
                className="text-[15px] font-black text-white uppercase tracking-widest block" />
            )}
            {data.headerSettings.role && (
              <EdDark value={data.role} onChange={v => up({ role: v })} placeholder="Your Role"
                className="text-[9px] text-white/70 uppercase tracking-wider mt-1 block" />
            )}
          </div>
        )}

        <ContactSection fields={data.contactFields} onChange={f => up({ contactFields: f })}
          label={getLabel('contact', 'Contact')} onLabelChange={v => setLabel('contact', v)} isPreview={isPreviewMode} />
        <SkillsSection skills={data.skills} onChange={s => up({ skills: s })}
          label={getLabel('skills', 'Skills')} onLabelChange={v => setLabel('skills', v)}
          accentColor={accentColor} isPreview={isPreviewMode} />
        <LanguagesSection languages={data.languages} onChange={l => up({ languages: l })}
          label={getLabel('languages', 'Languages')} onLabelChange={v => setLabel('languages', v)}
          accentColor={accentColor} isPreview={isPreviewMode} />
        <HobbiesSection hobbies={data.hobbies} onChange={h => up({ hobbies: h })}
          label={getLabel('hobbies', 'Hobbies')} onLabelChange={v => setLabel('hobbies', v)} isPreview={isPreviewMode} />
      </div>

      {/* ── MAIN COLUMN ── */}
      <div className="flex-1 bg-white/95 flex flex-col" style={{ paddingTop: `${32 * scale}px`, paddingBottom: `${32 * scale}px`, paddingLeft: `${28 * scale}px`, paddingRight: `${28 * scale}px` }} onClick={e => e.stopPropagation()}>
        {data.mainSections.map((id, idx) => {
          const nextId = data.mainSections[idx + 1];
          const nextLabel = nextId ? getSectionLabel(nextId) : 'Section';
          const showDivider = !isPreviewMode && idx < data.mainSections.length - 1;

          return (
            <React.Fragment key={id}>
              {renderMainSection(id, idx)}
              {showDivider && (
                <SectionDivider
                  nextSectionLabel={nextLabel}
                  onAddSection={() => openAddSection(idx)}
                  onAddNextSection={() => {
                    // Move next section into focus
                    setActiveSection(nextId);
                  }}
                />
              )}
            </React.Fragment>
          );
        })}

        {/* Add section at end */}
        {!isPreviewMode && (
          <SectionDivider
            nextSectionLabel="New Section"
            onAddSection={() => openAddSection(data.mainSections.length - 1)}
            onAddNextSection={() => openAddSection(data.mainSections.length - 1)}
          />
        )}

        {designSettings.signatureUrl && (
          <div className="mt-12 flex justify-end">
            <div className="flex flex-col items-center">
              <img src={designSettings.signatureUrl} alt="Signature" className="h-16 object-contain mix-blend-multiply" />
              <div className="w-48 h-px bg-gray-300 mt-1 mb-2"></div>
              <span className="text-[12px] text-gray-500 font-medium">Signature</span>
            </div>
          </div>
        )}
      </div>
      </div>

      {designSettings.showBranding && (
        <div className="border-t border-gray-200 bg-gray-50 px-10 py-3 flex justify-between opacity-70 mt-auto">
          <span className="text-[9px] text-gray-500 font-medium">www.aynemra.site</span>
          <span className="text-[9px] text-gray-500 font-medium tracking-wide">POWERED BY AYNEMRA</span>
        </div>
      )}
      </div>{/* end t1-inner-canvas */}
    </div>
  );
}
