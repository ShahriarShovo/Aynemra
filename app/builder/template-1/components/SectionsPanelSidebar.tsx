'use client';
import React, { useState, useCallback, useEffect } from 'react';
import {
  SectionPreview, CustomPreview, StrengthsPreview, VolunteeringPreview,
  IndustryExpertisePreview, MyTimePreview, FindMeOnlinePreview,
  AwardsPreview, ReferencesPreview, PublicationsPreview, BooksPreview,
  AdditionalExperiencePreview, AdditionalSkillsPreview, SignaturePreview,
  CertificationsPreview, LanguagesPreview, InterestsPreview, MyLifePhilosophyPreview,
  AdditionalPublicationsPreview, ProjectsPreview
} from '../../template-3/components/previews';

export interface SectionDef {
  id: string;
  type: string;
  label: string;
  preview: React.ReactNode;
}

export const SECTIONS: SectionDef[] = [
  { id: 'custom',                 type: 'custom',                 label: 'Custom Title',            preview: <CustomPreview /> },
  { id: 'projects',               type: 'projects',               label: 'Projects',                preview: <ProjectsPreview /> },
  { id: 'certifications',         type: 'certifications',         label: 'Certifications',          preview: <CertificationsPreview /> },
  { id: 'languages',              type: 'languages',              label: 'Languages',               preview: <LanguagesPreview /> },
  { id: 'strengths',              type: 'strengths',              label: 'Strengths',               preview: <StrengthsPreview /> },
  { id: 'volunteering',           type: 'volunteering',           label: 'Volunteering',            preview: <VolunteeringPreview /> },
  { id: 'industryExpertise',      type: 'industryExpertise',      label: 'Industry Expertise',      preview: <IndustryExpertisePreview /> },
  { id: 'interests',              type: 'interests',              label: 'Interests',               preview: <InterestsPreview /> },
  { id: 'myTime',                 type: 'myTime',                 label: 'My time',                 preview: <MyTimePreview /> },
  { id: 'findMeOnline',           type: 'findMeOnline',           label: 'Find me online',          preview: <FindMeOnlinePreview /> },
  { id: 'awards',                 type: 'awards',                 label: 'Awards',                  preview: <AwardsPreview /> },
  { id: 'references',             type: 'references',             label: 'References',              preview: <ReferencesPreview /> },
  { id: 'myLifePhilosophy',       type: 'myLifePhilosophy',       label: 'My Life Philosophy',      preview: <MyLifePhilosophyPreview /> },
  { id: 'publications',           type: 'publications',           label: 'Publications',            preview: <PublicationsPreview /> },
  { id: 'books',                  type: 'books',                  label: 'Books',                   preview: <BooksPreview /> },
  { id: 'additionalExperience',   type: 'additionalExperience',   label: 'Additional Experience',   preview: <AdditionalExperiencePreview /> },
  { id: 'additionalSkills',       type: 'additionalSkills',       label: 'Additional Skills',       preview: <AdditionalSkillsPreview /> },
  { id: 'additionalPublications', type: 'additionalPublications', label: 'Additional Publications', preview: <AdditionalPublicationsPreview /> },
  { id: 'signature',              type: 'signature',              label: 'Signature',               preview: <SignaturePreview /> },
];

export interface SectionDragPayload {
  type: string;
  label: string;
}

interface Props {
  accentColor?: string;
  usedSectionLabels?: string[];
  onAdd: (type: string, title: string) => void;
  onDragStateChange?: (isDragging: boolean) => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  targetInfo?: {
    column: 'main' | 'sidebar';
    sectionLabel?: string;
  } | null;
  onClearTarget?: () => void;
}

export default function SectionsPanelSidebar({
  accentColor = '#1f2937',
  usedSectionLabels = [],
  onAdd,
  onDragStateChange,
  isCollapsed = false,
  onToggleCollapse,
  targetInfo,
  onClearTarget,
}: Props) {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showUsed, setShowUsed] = useState(false);
  const [isCustomConfigMode, setIsCustomConfigMode] = useState(false);
  const [customTitleInput, setCustomTitleInput] = useState('Custom Section');
  const [draggingId, setDraggingId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleCardClick = (section: SectionDef) => {
    if (section.id === 'custom') {
      setIsCustomConfigMode(true);
      return;
    }
    onAdd(section.type, section.label);
  };

  const handleCustomConfirm = () => {
    onAdd('custom', customTitleInput.trim() || 'Custom Section');
    setIsCustomConfigMode(false);
  };

  const handleDragStart = (e: React.DragEvent, section: SectionDef, overrideTitle?: string) => {
    const title = overrideTitle || (section.id === 'custom' ? (customTitleInput.trim() || 'Custom Section') : section.label);
    const payload: SectionDragPayload = {
      type: section.type,
      label: title,
    };
    e.dataTransfer.setData('application/x-t1-section', JSON.stringify(payload));
    e.dataTransfer.setData('text/plain', title);
    e.dataTransfer.effectAllowed = 'copy';
    setDraggingId(section.id);
    onDragStateChange?.(true);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    onDragStateChange?.(false);
  };

  const isSectionUsed = useCallback((sec: SectionDef) => {
    return usedSectionLabels.some(l => {
      const normL = l.toLowerCase().trim();
      const normLabel = sec.label.toLowerCase().trim();
      if (normL === normLabel) return true;
      if (sec.id === 'certifications' && (normL === 'certification' || normL === 'certifications')) return true;
      if (sec.id === 'projects' && (normL === 'project' || normL === 'projects')) return true;
      return false;
    });
  }, [usedSectionLabels]);

  const filteredSections = SECTIONS.filter(s =>
    s.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const unusedSections = filteredSections.filter(s => !isSectionUsed(s));
  const usedSections = filteredSections.filter(s => isSectionUsed(s));

  if (!mounted) {
    return (
      <aside
        className="w-[350px] sm:w-[360px] bg-white border-r border-gray-200 flex flex-col shrink-0 z-30 select-none h-full shadow-xs"
        aria-label="Add Section Panel"
        suppressHydrationWarning
      >
        <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white shadow-2xs shrink-0"
              style={{ backgroundColor: accentColor || '#1f2937' }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </div>
            <div className="min-w-0">
              <h2 className="text-[16px] font-bold text-gray-900 leading-tight truncate">Add Section</h2>
              <p className="text-[11px] text-gray-500 mt-0.5 truncate">Drag to canvas or click + Add</p>
            </div>
          </div>
        </div>

        <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/60 shrink-0">
          <div className="h-8 bg-gray-200/60 rounded-lg animate-pulse" />
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3.5">
          <div className="h-44 bg-gray-100/70 border border-gray-200 rounded-xl animate-pulse" />
          <div className="h-44 bg-gray-100/70 border border-gray-200 rounded-xl animate-pulse" />
        </div>
      </aside>
    );
  }

  if (isCollapsed) {
    return (
      <aside
        className="w-12 bg-white border-r border-gray-200 flex flex-col items-center py-4 shrink-0 transition-all duration-300 z-30 select-none shadow-xs"
        aria-label="Sections sidebar collapsed"
      >
        <button
          onClick={onToggleCollapse}
          className="w-8 h-8 rounded-lg flex items-center justify-center text-white shadow-sm mb-6 hover:opacity-90 transition-opacity"
          style={{ backgroundColor: accentColor || '#1f2937' }}
          title="Open Sections Panel"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>

        <button
          onClick={onToggleCollapse}
          className="flex-1 flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-gray-800 transition-colors w-full"
          title="Open Sections Panel"
        >
          <span
            style={{
              writingMode: 'vertical-rl',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
            }}
          >
            Sections
          </span>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </aside>
    );
  }

  return (
    <aside
      className="w-[350px] sm:w-[360px] bg-white border-r border-gray-200 flex flex-col shrink-0 transition-all duration-300 z-30 select-none h-full shadow-xs"
      aria-label="Add Section Panel"
    >
      {/* ── Header ── */}
      <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white shadow-2xs shrink-0"
            style={{ backgroundColor: accentColor || '#1f2937' }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>
          <div className="min-w-0">
            <h2 className="text-[16px] font-bold text-gray-900 leading-tight truncate">
              {isCustomConfigMode ? 'Configure Section' : 'Add Section'}
            </h2>
            <p className="text-[11px] text-gray-500 mt-0.5 truncate">
              {isCustomConfigMode ? 'Customize section title' : 'Drag to canvas or click + Add'}
            </p>
          </div>
        </div>

        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors shrink-0"
            title="Collapse Sidebar"
            aria-label="Collapse sidebar"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
        )}
      </div>

      {/* ── Active Target Indicator Banner ── */}
      {targetInfo && !isCustomConfigMode && (
        <div className="mx-4 mt-3 px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-200/80 flex items-center justify-between text-xs animate-fadeIn shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="text-emerald-900 truncate">
              Insert into: <strong>{targetInfo.column === 'main' ? 'Main Column' : 'Sidebar Column'}</strong>
              {targetInfo.sectionLabel ? ` (after ${targetInfo.sectionLabel})` : ''}
            </span>
          </div>
          {onClearTarget && (
            <button
              onClick={onClearTarget}
              className="text-emerald-600 hover:text-emerald-950 font-bold text-xs ml-2 shrink-0 px-1"
              title="Clear target divider"
            >
              ✕
            </button>
          )}
        </div>
      )}

      {/* ── Content Body ── */}
      {isCustomConfigMode ? (
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col justify-between">
          <div className="space-y-5">
            <button
              onClick={() => setIsCustomConfigMode(false)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline"
              style={{ color: accentColor || '#1f2937' }}
            >
              ← Back to all sections
            </button>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Section Title
              </label>
              <input
                type="text"
                value={customTitleInput}
                onChange={(e) => setCustomTitleInput(e.target.value)}
                placeholder="e.g. Key Projects, Certifications..."
                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2"
                autoFocus
              />
            </div>

            {/* Live Preview & Drag Target */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Live Preview
                </span>
                <span className="text-[10px] text-gray-400">
                  (Drag preview onto canvas)
                </span>
              </div>
              <div
                draggable
                onDragStart={(e) => handleDragStart(e, { id: 'custom', type: 'custom', label: customTitleInput, preview: null }, customTitleInput)}
                onDragEnd={handleDragEnd}
                className="p-3 bg-white border border-gray-200 rounded-lg shadow-2xs cursor-grab hover:shadow-md transition-shadow"
              >
                <div className="border-b-2 pb-1 mb-2" style={{ borderColor: accentColor || '#1f2937' }}>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-gray-900">
                    {customTitleInput || 'CUSTOM TITLE'}
                  </span>
                </div>
                <div className="text-[11px] text-gray-600 flex justify-between font-semibold">
                  <span>Sample Entry</span>
                  <span className="text-[10px] text-gray-400">2023 - Present</span>
                </div>
                <p className="text-[10px] text-gray-500 mt-1">
                  Custom entry description highlighting achievements and details.
                </p>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-gray-100 flex gap-2">
            <button
              onClick={() => setIsCustomConfigMode(false)}
              className="flex-1 py-2.5 px-3 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-xl text-xs font-semibold transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleCustomConfirm}
              className="flex-1 py-2.5 px-3 text-white rounded-xl text-xs font-bold shadow-sm transition-opacity hover:opacity-95"
              style={{ backgroundColor: accentColor || '#1f2937' }}
            >
              Add Section
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0">
          {/* Search */}
          <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/60 shrink-0">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sections..."
                className="w-full pl-8 pr-7 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1"
              />
              <svg
                className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <circle cx="11" cy="11" r="8" strokeWidth="2" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" strokeWidth="2" />
              </svg>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Single Column Scrollable List */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3.5">
            {unusedSections.map((sec) => {
              const isCardDragging = draggingId === sec.id;
              return (
                <div
                  key={sec.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, sec)}
                  onDragEnd={handleDragEnd}
                  onClick={() => handleCardClick(sec)}
                  className={`group relative bg-white rounded-xl border transition-all duration-200 p-3 cursor-grab active:cursor-grabbing text-left ${
                    isCardDragging
                      ? 'opacity-40 scale-95 border-dashed shadow-inner'
                      : 'border-gray-200 hover:shadow-md'
                  }`}
                  onMouseEnter={(e) => {
                    if (!isCardDragging) {
                      e.currentTarget.style.borderColor = accentColor || '#1f2937';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isCardDragging) {
                      e.currentTarget.style.borderColor = '#E5E7EB';
                    }
                  }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      {/* Drag handle dots */}
                      <span className="text-gray-300 group-hover:text-gray-500 text-[11px] leading-none select-none">
                        ⠿
                      </span>
                      <span className="text-[13px] font-bold text-gray-800 transition-colors truncate">
                        {sec.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCardClick(sec);
                      }}
                      className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full transition-all shrink-0 hover:scale-105 active:scale-95"
                      style={{
                        backgroundColor: accentColor ? `${accentColor}18` : '#f3f4f6',
                        color: accentColor || '#1f2937',
                      }}
                    >
                      + Add
                    </button>
                  </div>

                  <div className="w-full h-[132px] rounded-lg overflow-hidden border border-gray-100 bg-white relative pointer-events-none">
                    <SectionPreview>{sec.preview}</SectionPreview>
                  </div>

                  {/* Drag affordance hint on hover */}
                  <div className="mt-1 flex items-center justify-center gap-1 text-[10px] text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>Drag onto canvas or click to add</span>
                  </div>
                </div>
              );
            })}

            {unusedSections.length === 0 && (
              <div className="text-center py-8 text-xs text-gray-400">
                No matching sections found.
              </div>
            )}

            {/* Already used sections */}
            {usedSections.length > 0 && (
              <div className="pt-2 border-t border-gray-100">
                <button
                  onClick={() => setShowUsed(!showUsed)}
                  className="w-full flex items-center justify-between py-2 text-xs font-semibold text-gray-500 hover:text-gray-800 transition-colors"
                >
                  <span>Already added to resume ({usedSections.length})</span>
                  <span>{showUsed ? '▴' : '▾'}</span>
                </button>

                {showUsed && (
                  <div className="space-y-3 pt-2">
                    {usedSections.map((sec) => (
                      <div
                        key={sec.id}
                        className="relative bg-gray-50 rounded-xl border border-gray-200 p-3 opacity-60 text-left select-none"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[13px] font-bold text-gray-600 truncate">
                            {sec.label}
                          </span>
                          <span className="text-[10px] font-semibold bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full shrink-0">
                            In Resume
                          </span>
                        </div>
                        <div className="w-full h-[100px] rounded-lg overflow-hidden border border-gray-200 bg-white relative pointer-events-none">
                          <SectionPreview>{sec.preview}</SectionPreview>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
