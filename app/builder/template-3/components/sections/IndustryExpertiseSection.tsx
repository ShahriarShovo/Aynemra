import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { nanoid } from 'nanoid';
import { ResumeData } from '../../types';

/* ── Manual slider ───────────────────────────────────────────────────────────
 * Native <input type="range"> can't stop an ancestor with draggable="true"
 * from hijacking the drag — the browser walks up the tree and starts an
 * HTML5 drag regardless of any stopPropagation on descendants. So we build
 * the slider ourselves using pointer events and preventDefault() on
 * pointerdown, which is the only reliable way to suppress native drag.
 * ------------------------------------------------------------------------- */
function Slider({
  value,
  onChange,
  disabled = false,
}: {
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = React.useState(false);

  const updateFromClientX = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    onChange(pct);
  };

  const handleDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();           // ← suppresses native HTML5 drag
    e.stopPropagation();
    try { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); } catch { }
    setDragging(true);
    updateFromClientX(e.clientX);
  };

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    e.preventDefault();
    e.stopPropagation();
    updateFromClientX(e.clientX);
  };

  const handleUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    e.stopPropagation();
    setDragging(false);
    try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId); } catch { }
  };

  const pct = (value ?? 0.5) * 100;

  return (
    <div
      ref={ref}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      onDragStart={e => { e.preventDefault(); e.stopPropagation(); }}
      draggable={false}
      className="relative flex items-center h-4 select-none"
      style={{ touchAction: 'none', cursor: disabled ? 'default' : 'pointer' }}
    >
      <div className="absolute inset-x-0 h-[2px] bg-gray-200 rounded-sm">
        <div className="h-[2px] bg-[#1f2937] rounded-sm" style={{ width: `${pct}%` }} />
      </div>
      <div
        className="absolute w-2.5 h-2.5 bg-[#1f2937] rounded-full shadow-sm"
        style={{ left: `calc(${pct}% - 5px)` }}
      />
    </div>
  );
}

export const IndustryExpertiseSection = ({
  data,
  onChange,
  activeSection,
  activeEntry,
  setActiveEntry,
  labels,
  onLabelChange,
  onSectionClick,
  sectionOrder,
  onSectionsChange,
  isPreviewMode = false,
  isAtsMode = true,
  removeSection,
  moveEntryByIndex,
  deleteEntryByIndex,
  reorderEntryByIndex,
}: SectionProps) => {
  const up = (patch: Partial<ResumeData>) => onChange({ ...data, ...patch });
  const clickSection = (id: string) => onSectionClick(id);
  const setLabel = (key: string, v: string) => onLabelChange(key, v);

  const secCls = (id: string) => `sec-wrapper transition-all duration-200 ${!isPreviewMode
    ? `rounded-lg border border-transparent ${activeSection === id ? 'active-section-style border-brand-green/30 bg-green-50/10' : 'hover:border-gray-200'
    } ${isAtsMode ? 'px-1' : ''}`
    : ''
    }`;

  const moveSection = (id: string, dir: number) => {
    const idx = sectionOrder.indexOf(id);
    if (idx === -1) return;
    const newIdx = idx + dir;
    if (newIdx < 0 || newIdx >= sectionOrder.length) return;
    const newOrder = [...sectionOrder];
    newOrder[idx] = newOrder[newIdx];
    newOrder[newIdx] = id;
    onSectionsChange(newOrder);
  };

  const inds = data.industryExpertise || [];

  type IndustryExpertiseItem = (typeof inds)[number];

  const indUp = (
    i: number,
    patch: Partial<IndustryExpertiseItem>
  ) => {
    const arr = [...inds];
    arr[i] = { ...arr[i], ...patch };
    up({ industryExpertise: arr });
  };

  // FIX 1: extracted addEntry so we can capture the new id and focus it
  const addEntry = () => {
    const newId = nanoid();
    up({
      industryExpertise: [...inds, { id: newId, label: '', level: 0.5 }],
    });
    setActiveEntry(newId);
  };

  return (
    <div className={secCls('industryExpertise')} onClick={() => clickSection('industryExpertise')}>
      <SecHead
        label={labels.industryExpertise || 'Industry Expertise'}
        onChange={v => setLabel('industryExpertise', v)}
      />
      {activeSection === 'industryExpertise' && (
        <Toolbar
          onAdd={addEntry}
          onSettings={() => { }}
          showCal={false}
          onMoveUp={() => moveSection('industryExpertise', -1)}
          onMoveDown={() => moveSection('industryExpertise', 1)}
          onDeleteSection={() => removeSection('industryExpertise')}
          isFirst={sectionOrder.indexOf('industryExpertise') === 0}
          isLast={sectionOrder.indexOf('industryExpertise') === sectionOrder.length - 1}
        />
      )}
      <div className="grid grid-cols-3 gap-x-6 gap-y-3 mt-2">
        {inds.map((ind, i) => (
          <Entry
            key={ind.id}
            id={ind.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveEntryByIndex('industryExpertise', i, -1)}
            onMoveDown={() => moveEntryByIndex('industryExpertise', i, 1)}
            onDelete={() => deleteEntryByIndex('industryExpertise', i)}
            canDelete={true}
            arrKey="industryExpertise"
            onReorder={(f, t) => reorderEntryByIndex('industryExpertise', f, t)}
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === inds.length - 1}
            onAddEntry={addEntry}
          >
            <div className="w-full">
              <Editable
                value={ind.label}
                onChange={v => indUp(i, { label: v })}
                placeholder="Field or industry"
                className="text-[11px] font-bold text-gray-800 block mb-1"
              />

              {!isPreviewMode ? (
                <Slider
                  value={ind.level ?? 0.5}
                  onChange={v => indUp(i, { level: v })}
                />
              ) : (
                <div className="relative h-[2px] bg-gray-200 rounded-sm mt-1">
                  <div
                    className="h-[2px] bg-[#1f2937] rounded-sm pointer-events-none"
                    style={{ width: `${(ind.level ?? 0.5) * 100}%` }}
                  />
                  <div
                    className="absolute top-[-3px] w-2 h-2 bg-[#1f2937] rounded-full pointer-events-none"
                    style={{ left: `calc(${(ind.level ?? 0.5) * 100}% - 4px)` }}
                  />
                </div>
              )}
            </div>
          </Entry>
        ))}
      </div>
    </div>
  );
};