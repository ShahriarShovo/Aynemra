'use client';
import React, { useState, useRef, useCallback } from 'react';

// ── Section catalogue ─────────────────────────────────────────────────────────
export interface PaletteSection {
  type: string;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const Icon = ({ d, size = 15 }: { d: string; size?: number }) => (
  React.createElement('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' },
    React.createElement('path', { d })
  )
);

export const PALETTE_SECTIONS: PaletteSection[] = [
  { type: 'custom',                 label: 'Custom Section',         description: 'Free-form section with custom title',    icon: null },
  { type: 'projects',               label: 'Projects',               description: 'Showcase personal or work projects',    icon: null },
  { type: 'certifications',         label: 'Certifications',         description: 'Professional certificates and badges',  icon: null },
  { type: 'languages',              label: 'Languages',              description: 'Spoken / written languages',            icon: null },
  { type: 'strengths',              label: 'Strengths',              description: 'Key personal strengths',               icon: null },
  { type: 'volunteering',           label: 'Volunteering',           description: 'Community and volunteer work',          icon: null },
  { type: 'industryExpertise',      label: 'Industry Expertise',     description: 'Domain skills and expertise bars',      icon: null },
  { type: 'interests',              label: 'Interests',              description: 'Hobbies, passions and interests',       icon: null },
  { type: 'myTime',                 label: 'My Time',                description: 'Visual pie-chart of time allocation',   icon: null },
  { type: 'findMeOnline',           label: 'Find Me Online',         description: 'Social media and portfolio links',      icon: null },
  { type: 'awards',                 label: 'Awards',                 description: 'Accolades and recognition',             icon: null },
  { type: 'references',             label: 'References',             description: 'Professional references',              icon: null },
  { type: 'myLifePhilosophy',       label: 'Life Philosophy',        description: 'Personal motto or philosophy',          icon: null },
  { type: 'publications',           label: 'Publications',           description: 'Articles, papers and books written',   icon: null },
  { type: 'books',                  label: 'Books',                  description: 'Reading list or books authored',        icon: null },
  { type: 'additionalExperience',   label: 'Additional Experience',  description: 'Freelance or side experience',          icon: null },
  { type: 'additionalSkills',       label: 'Additional Skills',      description: 'Tech stack or extra skills',            icon: null },
  { type: 'additionalPublications', label: 'Additional Publications',description: 'Additional papers or writing',          icon: null },
  { type: 'signature',              label: 'Signature',              description: 'Handwritten or typed signature',        icon: null },
];

export interface SectionDragData {
  type: string;
  label: string;
}

export default function SectionsPaletteSidebar({
  accentColor = '#1a7a4a',
  usedSectionLabels = [],
  onAddSection,
}: {
  accentColor?: string;
  usedSectionLabels?: string[];
  onAddSection: (type: string, label: string, target: 'main' | 'sidebar') => void;
}) {
  const [search, setSearch] = useState('');
  const [collapsed, setCollapsed] = useState(false);

  const isUsed = (sec: PaletteSection) =>
    usedSectionLabels.some(l => l.toLowerCase().trim() === sec.label.toLowerCase().trim());

  const filtered = PALETTE_SECTIONS.filter(s =>
    s.label.toLowerCase().includes(search.toLowerCase()) ||
    s.description.toLowerCase().includes(search.toLowerCase())
  );

  const unused = filtered.filter(s => !isUsed(s));
  const used   = filtered.filter(s => isUsed(s));

  return (
    <aside
      className={`flex flex-col bg-white border-r border-gray-200 overflow-hidden shrink-0 transition-all duration-300 ${collapsed ? 'w-10' : 'w-[248px]'}`}
      style={{ height: '100%' }}
    >
      {collapsed ? (
        <button
          onClick={() => setCollapsed(false)}
          className="flex-1 flex flex-col items-center justify-center gap-2 text-gray-400 hover:text-gray-700 hover:bg-gray-50 transition-colors w-full"
          title="Open section palette"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
            <rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
          </svg>
          <span style={{ writingMode: 'vertical-rl', fontSize: 9, fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#9ca3af' }}>Sections</span>
        </button>
      ) : (
        <>
          <div className="flex items-center justify-between px-3.5 pt-4 pb-2.5 shrink-0">
            <div>
              <h2 className="text-[13px] font-bold text-gray-900 leading-tight">Sections</h2>
              <p className="text-[10px] text-gray-400 mt-0.5">Drag onto your résumé</p>
            </div>
            <button onClick={() => setCollapsed(true)} className="w-6 h-6 rounded-md flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors" title="Collapse">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
          </div>

          <div className="mx-3.5 mb-3 px-2.5 py-2 rounded-lg bg-blue-50 border border-blue-100 flex items-start gap-2 shrink-0">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={accentColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-0.5 shrink-0">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <p style={{ fontSize: 9.5, color: '#6b7280', lineHeight: 1.4 }}>
              Drag a card onto the <b style={{ color: '#374151' }}>main</b> or <b style={{ color: '#374151' }}>sidebar</b> column of your résumé.
            </p>
          </div>

          <div className="px-3.5 pb-2.5 shrink-0">
            <div className="relative">
              <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search sections…"
                className="w-full pl-7 pr-6 py-1.5 bg-gray-50 border border-gray-200 rounded-lg text-[11px] text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1" />
              {search && <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 text-xs">✕</button>}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto px-3.5 pb-4 space-y-1.5 min-h-0">
            {unused.length === 0 && used.length === 0 && (
              <div className="text-center py-8 text-[11px] text-gray-400">No sections match your search.</div>
            )}
            {unused.map(sec => (
              <PaletteCard key={sec.type} section={sec} accentColor={accentColor} isUsed={false} />
            ))}
            {used.length > 0 && (
              <div className="pt-2">
                <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5 px-1">Already in résumé</p>
                {used.map(sec => (
                  <PaletteCard key={sec.type} section={sec} accentColor={accentColor} isUsed={true} />
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </aside>
  );
}

function PaletteCard({ section, accentColor, isUsed }: { section: PaletteSection; accentColor: string; isUsed: boolean }) {
  const [isDragging, setIsDragging] = useState(false);
  const elRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={elRef}
      draggable
      onDragStart={e => {
        const payload: SectionDragData = { type: section.type, label: section.label };
        e.dataTransfer.setData('application/x-section-palette', JSON.stringify(payload));
        e.dataTransfer.effectAllowed = 'copy';
        setIsDragging(true);
      }}
      onDragEnd={() => setIsDragging(false)}
      title={section.description}
      className={`group relative flex items-center gap-2.5 px-3 py-2.5 rounded-lg border select-none transition-all duration-150 ${
        isDragging ? 'opacity-50 scale-95 border-dashed cursor-grabbing' :
        isUsed     ? 'bg-gray-50 border-gray-200 opacity-60 cursor-not-allowed' :
                     'bg-white border-gray-200 hover:shadow-md hover:-translate-y-px cursor-grab'
      }`}
      style={isDragging ? { borderColor: accentColor } : {}}
      onMouseEnter={e => { if (!isDragging && !isUsed) (e.currentTarget as HTMLElement).style.borderColor = accentColor; }}
      onMouseLeave={e => { if (!isDragging)             (e.currentTarget as HTMLElement).style.borderColor = ''; }}
    >
      <div className="w-6 h-6 rounded-md flex items-center justify-center shrink-0 text-[10px] font-bold"
        style={{ backgroundColor: `${accentColor}18`, color: accentColor }}>
        {section.label.charAt(0).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-semibold text-gray-800 leading-tight truncate">{section.label}</p>
        {isUsed && <p className="text-[9px] text-gray-400 font-medium mt-0.5">Already added</p>}
      </div>
      <div className="shrink-0 text-gray-300 group-hover:text-gray-400 transition-colors">
        <svg width="10" height="10" viewBox="0 0 16 16" fill="currentColor">
          <circle cx="4" cy="4" r="1.5"/><circle cx="12" cy="4" r="1.5"/>
          <circle cx="4" cy="8" r="1.5"/><circle cx="12" cy="8" r="1.5"/>
          <circle cx="4" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/>
        </svg>
      </div>
    </div>
  );
}
