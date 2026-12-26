'use client';
import React, { useState, useCallback, useRef } from 'react';
import { T2ResumeData, T2DesignSettings } from '../types';
import { Ed7, SettingsIcon } from './T2Primitives';
import {
  T2ExperienceSection, T2EducationSection, T2CoreSkillsSection,
  T2TechnicalSkillsSection, T2LeadershipSection, T2CustomSection as T2CustomSectionBlock,
} from './T2Sections';
import T2SectionDivider from './T2SectionDivider';
import { A4_W } from '../a4';

// ─── Icons ─────────────────────────────────────────────────────────────────────
const PhoneIcon   = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.62 3.36 2 2 0 0 1 3.6 1.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.37a16 16 0 0 0 6 6l.94-.94a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 16l.19.92z"/></svg>;
const MailIcon    = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>;
const LinkedInIcon= () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>;
const PinIcon     = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>;
const LinkIcon    = () => <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>;
const PlusSmIcon  = () => <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const XSmIcon     = () => <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>;

// ─── Header Settings Panel ─────────────────────────────────────────────────────
function T2HeaderSettings({ settings, urls, onToggle, onUrlsChange, onClose }: {
  settings: T2ResumeData['headerSettings'];
  urls: T2ResumeData['urls'];
  onToggle: (k: keyof T2ResumeData['headerSettings'], v: boolean) => void;
  onUrlsChange: (urls: T2ResumeData['urls']) => void;
  onClose: () => void;
}) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [onClose]);

  const toggleFields: { key: keyof typeof settings; label: string }[] = [
    { key: 'photo',    label: 'Photo' },
    { key: 'role',     label: 'Job Title' },
    { key: 'phone',    label: 'Phone' },
    { key: 'email',    label: 'Email' },
    { key: 'linkedin', label: 'LinkedIn' },
    { key: 'location', label: 'Location' },
  ];

  const addUrl = () => {
    onUrlsChange([...urls, { id: Date.now().toString(), label: 'yoursite.com', url: 'https://yoursite.com' }]);
  };
  const removeUrl = (id: string) => {
    onUrlsChange(urls.filter(u => u.id !== id));
  };
  const updateUrl = (id: string, field: 'label' | 'url', val: string) =>
    onUrlsChange(urls.map(u => u.id === id ? { ...u, [field]: val } : u));

  return (
    <div ref={ref} className="absolute top-8 right-0 z-50 bg-white rounded-xl shadow-2xl border border-gray-100 p-4 w-64"
      onClick={e => e.stopPropagation()}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-[12px] font-bold text-gray-700">Header Fields</span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-lg leading-none">✕</button>
      </div>

      {/* Standard toggles */}
      {toggleFields.map(f => (
        <label key={f.key} className="flex items-center justify-between mb-2 cursor-pointer">
          <span className="text-[11px] text-gray-600">{f.label}</span>
          <button type="button" onClick={() => onToggle(f.key, !settings[f.key])}
            className={`relative w-8 h-4 rounded-full transition-colors ${settings[f.key] ? 'bg-brand-green' : 'bg-gray-300'}`}>
            <span className={`absolute top-0.5 left-0.5 w-3 h-3 bg-white rounded-full shadow-sm transition-transform ${settings[f.key] ? 'translate-x-4' : ''}`} />
          </button>
        </label>
      ))}

      {/* Divider */}
      <div className="h-px bg-gray-100 my-3" />

      {/* URL entries */}
      <div className="mb-2">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[11px] font-semibold text-gray-600 flex items-center gap-1"><LinkIcon /> URLs / Websites</span>
          <button type="button" onClick={addUrl}
            className="flex items-center gap-0.5 text-[10px] font-bold text-brand-green hover:opacity-70 transition-opacity">
            <PlusSmIcon /> Add
          </button>
        </div>

        {urls.length === 0 && (
          <p className="text-[10px] text-gray-400 italic">No URLs added yet.</p>
        )}

        {urls.map(u => (
          <div key={u.id} className="mb-2 bg-gray-50 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-wider">Label</span>
              <button type="button" onClick={() => removeUrl(u.id)}
                className="text-gray-300 hover:text-red-400 transition-colors"><XSmIcon /></button>
            </div>
            <input
              value={u.label}
              onChange={e => updateUrl(u.id, 'label', e.target.value)}
              placeholder="Display text"
              className="w-full text-[10px] border border-gray-200 rounded px-2 py-1 mb-1 outline-none focus:border-brand-green"
            />
            <input
              value={u.url}
              onChange={e => updateUrl(u.id, 'url', e.target.value)}
              placeholder="https://..."
              className="w-full text-[10px] border border-gray-200 rounded px-2 py-1 outline-none focus:border-brand-green"
            />
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Props ─────────────────────────────────────────────────────────────────────
interface Props {
  data: T2ResumeData;
  onChange: (d: T2ResumeData) => void;
  designSettings: T2DesignSettings;
  isPreviewMode?: boolean;
  onOpenAddSection?: (afterIdx: number) => void;
  isDragActive?: boolean;
  onDropSection?: (payload: { type: string; label: string }, afterIdx?: number | null) => void;
}

// ─── Main Canvas ───────────────────────────────────────────────────────────────
export default function ResumeCanvasT2({
  data, onChange, designSettings, isPreviewMode = false, onOpenAddSection,
  isDragActive = false, onDropSection,
}: Props) {
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [activeEntry,   setActiveEntry]   = useState<string | null>(null);
  const [showHdrSettings, setShowHdrSettings] = useState(false);
  const [isCanvasDropOver, setIsCanvasDropOver] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLInputElement>(null);

  const { fontFamily, fontSize, pageMargins, sectionSpacing, lineHeight, accentColor } = designSettings;

  // Real font multiplier — 1.0 | 1.1 | 1.25 (small/medium/large) or whatever mapping you want
  const fontScale = fontSize === 1 ? 0.9 : fontSize === 3 ? 1.1 : 1;
  const secSpacingMap: Record<number, string> = { 1: '8px', 2: '14px', 3: '22px', 4: '30px', 5: '40px' };
  const marginScale = pageMargins / 3;


  const up = useCallback((patch: Partial<T2ResumeData>) => onChange({ ...data, ...patch }), [data, onChange]);
  const getLabel = (id: string) => data.sectionLabels?.[id] ?? id;
  const setLabel = (id: string, v: string) => up({ sectionLabels: { ...data.sectionLabels, [id]: v } });

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => up({ photoUrl: typeof reader.result === 'string' ? reader.result : null });
    reader.readAsDataURL(file); e.target.value = '';
  };

  const moveSection = (id: string, dir: -1 | 1) => {
    const idx = data.sectionOrder.indexOf(id);
    const to = idx + dir;
    if (to < 0 || to >= data.sectionOrder.length) return;
    const next = [...data.sectionOrder]; [next[idx], next[to]] = [next[to], next[idx]];
    up({ sectionOrder: next });
  };
  const removeSection = (id: string) => {
    up({
      sectionOrder: data.sectionOrder.filter(s => s !== id),
      customSections: data.customSections.filter(s => s.id !== id),
    });
    if (activeSection === id) setActiveSection(null);
  };

  const renderSection = (id: string, idx: number) => {
    const isFirst = idx === 0;
    const isLast = idx === data.sectionOrder.length - 1;
    const isActive = activeSection === id;
    const shared = {
      isFirst, isLast, isPreview: isPreviewMode, isActive,
      onActivate: () => { setActiveSection(id); setActiveEntry(null); },
      onMoveSection: (d: -1 | 1) => moveSection(id, d),
      onDelete: () => removeSection(id),
      label: getLabel(id), onLabelChange: (v: string) => setLabel(id, v),
      activeEntry, onActivateEntry: (entryId: string | null) => {
        if (entryId && activeSection !== id) setActiveSection(id);
        setActiveEntry(entryId);
      },
    };

    if (id === 'experience') return (
      <T2ExperienceSection key={id} entries={data.experience}
        onChange={e => up({ experience: e })} {...shared} />
    );
    if (id === 'education') return (
      <T2EducationSection key={id} entries={data.education}
        onChange={e => up({ education: e })} {...shared} />
    );
    if (id === 'coreSkills') return (
      <T2CoreSkillsSection key={id} columns={data.coreSkillColumns}
        onChange={c => up({ coreSkillColumns: c })} {...shared} />
    );
    if (id === 'technicalSkills') return (
      <T2TechnicalSkillsSection key={id} content={data.technicalSkills}
        onChange={v => up({ technicalSkills: v })} {...shared} />
    );
    if (id === 'leadership') return (
      <T2LeadershipSection key={id} entries={data.leadership}
        onChange={e => up({ leadership: e })} {...shared} />
    );
    // Custom section
    const cs = data.customSections.find(s => s.id === id);
    if (cs) return (
      <T2CustomSectionBlock key={id} id={cs.id} entries={cs.entries} fields={cs.fields}
        onEntriesChange={v => up({ customSections: data.customSections.map(s => s.id === id ? { ...s, entries: v } : s) })}
        {...shared} />
    );
    return null;
  };

  const A4_H = Math.round(794 * 297 / 210);

  return (
    <>
      {/* ─────────────────────────────────────────────────────────────────
          Scoped styles. NOTE: the canvas itself carries NO transform.
          Font-size scaling is done by multiplying every distinct
          text-[Npx] size via a CSS variable. Add new sizes to the list
          if you introduce them in the future.
      ────────────────────────────────────────────────────────────────── */}
      <style>{`
        .t2-canvas-container {
          --t2-fs-mult: ${fontScale};
          --section-spacing: ${secSpacingMap[sectionSpacing] ?? '22px'};
          --accent-color: ${accentColor || '#000000'};
        }

        /* Font scaling — attribute selectors avoid escaping headaches */
        .t2-canvas-container .t2-sec-head-text,
        .t2-canvas-container [class~="text-[13px]"]   { font-size: calc(13px   * var(--t2-fs-mult)) !important; }
        .t2-canvas-container [class~="text-[14px]"]   { font-size: calc(14px   * var(--t2-fs-mult)) !important; }
        .t2-canvas-container [class~="text-[7px]"]    { font-size: calc(8px    * var(--t2-fs-mult)) !important; }
        .t2-canvas-container [class~="text-[8px]"]    { font-size: calc(9px    * var(--t2-fs-mult)) !important; }
        .t2-canvas-container [class~="text-[9px]"]    { font-size: calc(10px   * var(--t2-fs-mult)) !important; }
        .t2-canvas-container [class~="text-[10px]"]   { font-size: calc(12px   * var(--t2-fs-mult)) !important; }
        .t2-canvas-container [class~="text-[10.5px]"] { font-size: calc(12px   * var(--t2-fs-mult)) !important; }
        .t2-canvas-container [class~="text-[11px]"]   { font-size: calc(12px   * var(--t2-fs-mult)) !important; }
        .t2-canvas-container [class~="text-[12px]"]   { font-size: calc(12px   * var(--t2-fs-mult)) !important; }
        .t2-canvas-container [class~="text-[28px]"]   { font-size: calc(28px   * var(--t2-fs-mult)) !important; }

        /* Accent theming */
        .t2-canvas-container .sec-wrapper       { margin-bottom: var(--section-spacing) !important; }
        .t2-canvas-container .t2-sec-head       { border-color: var(--accent-color) !important; }
        .t2-canvas-container .t2-sec-head-text  { color: var(--accent-color) !important; }
        .t2-canvas-container .t2-name           { color: var(--accent-color) !important; }

        /* ★ THE MISSING PIECE: prevent mid-element page breaks */
        .t2-canvas-container [data-page-breakable] {
          break-inside: avoid;
          page-break-inside: avoid;
        }

        /* Preview/PDF-এ খালি field-এর placeholder দেখা যাবে না, কিন্তু জায়গা একই থাকবে */
        .t2-canvas-container.t2-preview [contenteditable]:empty::before { color: transparent !important; }

        /* Line-height override (unchanged behaviour) */
        ${
          lineHeight !== 2
            ? `.t2-canvas-container * { line-height: ${lineHeight === 1 ? '1.3' : '1.7'} !important; }`
            : ''
        }

        /* ── PRINT / PDF ─────────────────────────────────────────────── */
        @media print {
          @page { size: A4; margin: 0; }

          html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }

          /* Hide everything, then re-show only the resume */
          body * { visibility: hidden !important; }
          .t2-print-root,
          .t2-print-root * { visibility: visible !important; }

          .t2-print-root {
            position: absolute !important;
            inset: 0 auto auto 0 !important;
            width: 210mm !important;
          }

          .t2-canvas-container {
            width: 210mm !important;
            min-height: 297mm !important;
            box-shadow: none !important;
            margin: 0 !important;
          }

          /* Any visual page-break overlays must not print */
          .t2-page-breaker,
          [data-page-breaker] { display: none !important; }
        }
      `}</style>

      {/* ─────────────────────────────────────────────────────────────
          The canvas: fixed A4 size, NO transform.
          All scaling happens in a parent wrapper (see editor/preview).
      ────────────────────────────────────────────────────────────── */}
      <div
        ref={canvasRef}
        className={`t2-canvas-container bg-white shadow-xl relative ${isPreviewMode ? 't2-preview' : ''}`}
        data-branding={designSettings.showBranding ? '1' : '0'}
        style={{
          width: A4_W,
          minHeight: A4_H,
          fontFamily: `"${fontFamily}", sans-serif`,
        }}
        onClick={() => { setActiveSection(null); setActiveEntry(null); }}
        onDragOver={(e) => {
          if (!isDragActive || !e.dataTransfer.types.includes('application/x-t1-section')) return;
          e.preventDefault();
          e.dataTransfer.dropEffect = 'copy';
          if (!isCanvasDropOver) setIsCanvasDropOver(true);
        }}
        onDragLeave={(e) => {
          if (canvasRef.current && !canvasRef.current.contains(e.relatedTarget as Node)) {
            setIsCanvasDropOver(false);
          }
        }}
        onDrop={(e) => {
          e.preventDefault();
          setIsCanvasDropOver(false);
          const raw = e.dataTransfer.getData('application/x-t1-section');
          if (!raw) return;
          try {
            const payload = JSON.parse(raw);
            onDropSection?.(payload, null);
          } catch {}
        }}
      >
        {/* Canvas Drop Overlay */}
        {isDragActive && !isPreviewMode && (
          <div
            className={`absolute inset-0 pointer-events-none transition-all duration-150 z-30 ${
              isCanvasDropOver
                ? 'border-2 border-dashed bg-emerald-500/10'
                : 'border border-dashed border-gray-300'
            }`}
            style={isCanvasDropOver ? { borderColor: accentColor, backgroundColor: `${accentColor}15` } : {}}
          >
            {isCanvasDropOver && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span
                  className="px-3 py-1.5 rounded-full text-white text-[11px] font-bold shadow-lg"
                  style={{ backgroundColor: accentColor }}
                >
                  Drop to add section to résumé
                </span>
              </div>
            )}
          </div>
        )}
        <input ref={photoRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />

        <div style={{ padding: `${32 * marginScale}px ${36 * marginScale}px` }}>

        {/* ── HEADER ───────────────────────────────────────────────────────── */}
        <div className="relative mb-4" onClick={e => e.stopPropagation()}>
          {/* Settings Button */}
          {!isPreviewMode && (
            <div className="absolute top-0 right-0 z-50">
              <button type="button" onMouseDown={e => { e.preventDefault(); setShowHdrSettings(v => !v); }}
                className="w-6 h-6 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center transition-colors">
                <SettingsIcon />
              </button>
              {showHdrSettings && (
                <T2HeaderSettings
                  settings={data.headerSettings}
                  urls={data.urls ?? []}
                  onToggle={(k, v) => up({ headerSettings: { ...data.headerSettings, [k]: v } })}
                  onUrlsChange={newUrls => {
                    up({
                      urls: newUrls,
                      headerSettings: { ...data.headerSettings, urls: newUrls.length > 0 },
                    });
                  }}
                  onClose={() => setShowHdrSettings(false)}
                />
              )}
            </div>
          )}

          <div className="flex justify-between items-start gap-3" data-page-breakable>
            <div className="flex-1 flex flex-col">
              {/* Name — block with bottom margin to separate from role */}
              <Ed7 value={data.name} onChange={v => up({ name: v })} placeholder="YOUR NAME"
                className="t2-name text-[28px] font-black tracking-wide uppercase leading-tight mb-1" />
              {/* Role */}
              {data.headerSettings.role && (
                <Ed7 value={data.role} onChange={v => up({ role: v })} placeholder="Your Professional Title"
                  className="text-[11px] font-bold text-gray-700" />
              )}

              {/* Contact row */}
              <div className="flex items-center gap-4 flex-wrap mt-2">
                {data.headerSettings.phone && (
                  <div className="flex items-center gap-1">
                    <PhoneIcon />
                    <Ed7 value={data.phone} onChange={v => up({ phone: v })} placeholder="+00 00000000000"
                      className="text-[10px] text-gray-700" />
                  </div>
                )}
                {data.headerSettings.email && (
                  <div className="flex items-center gap-1">
                    <MailIcon />
                    <Ed7 value={data.email} onChange={v => up({ email: v })} placeholder="email@example.com"
                      className="text-[10px] text-gray-700" />
                  </div>
                )}
                {data.headerSettings.linkedin && (
                  <div className="flex items-center gap-1">
                    <LinkedInIcon />
                    <Ed7 value={data.linkedin} onChange={v => up({ linkedin: v })} placeholder="yourlinkedin"
                      className="text-[10px] text-gray-700" />
                  </div>
                )}
                {data.headerSettings.location && (
                  <div className="flex items-center gap-1">
                    <PinIcon />
                    <Ed7 value={data.location} onChange={v => up({ location: v })} placeholder="City, Country"
                      className="text-[10px] text-gray-700" />
                  </div>
                )}
                {/* URL entries */}
                {data.headerSettings.urls && (data.urls ?? []).map(u => (
                  <div key={u.id} className="flex items-center gap-1">
                    <LinkIcon />
                    <Ed7 value={u.label} onChange={v => up({ urls: (data.urls ?? []).map(x => x.id === u.id ? { ...x, label: v } : x) })}
                      placeholder="yoursite.com" className="text-[10px] text-gray-700" />
                  </div>
                ))}
              </div>
            </div>

            {/* Photo */}
            {data.headerSettings.photo && (
              <div
                className={`w-20 h-20 rounded overflow-hidden border border-gray-200 shrink-0 flex items-center justify-center bg-gray-100 ${!isPreviewMode ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
                onClick={() => !isPreviewMode && photoRef.current?.click()}
              >
                {data.photoUrl
                  ? <img src={data.photoUrl} alt="Profile" className="w-full h-full object-cover" />
                  : <span className="text-[8px] text-gray-400 text-center leading-tight px-2">{isPreviewMode ? '' : 'Click to\nadd photo'}</span>
                }
              </div>
            )}
          </div>

          {/* Divider line under header */}
          <div className="border-b border-gray-300 mt-2.5" />

          {/* Summary */}
          <div data-page-breakable>
            <Ed7 value={data.summary} onChange={v => up({ summary: v })} placeholder="Write a brief professional summary..."
              multiline className="text-[10px] text-gray-700 leading-relaxed mt-2 block w-full" />
          </div>
        </div>

        {/* ── SECTIONS ─────────────────────────────────────────────────────── */}
        <div className="relative" onClick={e => e.stopPropagation()}>
          {/* Divider after header/summary */}
          <T2SectionDivider
            afterIndex={-1}
            data={data}
            onChange={onChange}
            isPreview={isPreviewMode}
            onAddSection={onOpenAddSection ?? (() => {})}
            accentColor={designSettings.accentColor}
            pageMarginLeft={36 * marginScale}
            isDragActive={isDragActive}
            onDropHere={(payload) => onDropSection?.(payload, -1)}
          />

          {data.sectionOrder.map((id, idx) => (
            <React.Fragment key={id}>
              {renderSection(id, idx)}
              {/* Divider after every section */}
              <T2SectionDivider
                afterIndex={idx}
                data={data}
                onChange={onChange}
                isPreview={isPreviewMode}
                onAddSection={onOpenAddSection ?? (() => {})}
                accentColor={designSettings.accentColor}
                pageMarginLeft={36 * marginScale}
                isDragActive={isDragActive}
                onDropHere={(payload) => onDropSection?.(payload, idx)}
              />
            </React.Fragment>
          ))}
        </div>

        {/* Signature */}
        {designSettings.signatureUrl && (
          <div className="mt-10 flex justify-end" data-page-breakable>
            <div className="flex flex-col items-center">
              <img src={designSettings.signatureUrl} alt="Signature" className="h-14 object-contain mix-blend-multiply" />
              <div className="w-40 h-px bg-gray-300 mt-1 mb-1" />
              <span className="text-[10px] text-gray-500 font-medium">Signature</span>
            </div>
          </div>
        )}
      </div>

    </div>
    </>
  );
}
