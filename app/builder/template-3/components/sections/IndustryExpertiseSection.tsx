import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { nanoid } from 'nanoid';
import { ResumeData } from '../../types';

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

  const secCls = (id: string) => `sec-wrapper transition-all duration-200 ${
    !isPreviewMode
      ? `rounded-lg border border-transparent ${
          activeSection === id ? 'active-section-style border-brand-green/30 bg-green-50/10' : 'hover:border-gray-200'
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

  const indUp = (i: number, p: any) => {
    const arr = [...inds];
    arr[i] = { ...arr[i], ...p };
    up({ industryExpertise: arr });
  };

  return (
    <div className={secCls('industryExpertise')} onClick={() => clickSection('industryExpertise')}>
      <SecHead
        label={labels.industryExpertise || 'Industry Expertise'}
        onChange={v => setLabel('industryExpertise', v)}
      />
      {activeSection === 'industryExpertise' && (
        <Toolbar
          onAdd={() =>
            up({
              industryExpertise: [...inds, { id: nanoid(), label: 'Skill or field', level: 0.5 }],
            })
          }
          onSettings={() => {}}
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
            onAddEntry={() =>
              up({
                industryExpertise: [...inds, { id: nanoid(), label: 'Skill or field', level: 0.5 }],
              })
            }
          >
            <div className="w-full">
              <Editable
                value={ind.label}
                onChange={v => indUp(i, { label: v })}
                placeholder="Field or industry"
                className="text-[11px] font-bold text-gray-800 block mb-1"
              />

              {!isPreviewMode ? (
                <div
                  onDragStart={e => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  draggable
                  className="relative flex items-center h-4 select-none cursor-pointer"
                >
                  <div className="absolute inset-x-0 h-[2px] bg-gray-200 rounded-sm">
                    <div
                      className="h-[2px] bg-[#1f2937] rounded-sm pointer-events-none"
                      style={{ width: `${ind.level * 100}%` }}
                    />
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={ind.level}
                    onChange={e => indUp(i, { level: parseFloat(e.target.value) })}
                    className="w-full absolute inset-0 opacity-0 cursor-pointer h-full z-10"
                  />
                  <div
                    className="absolute w-2.5 h-2.5 bg-[#1f2937] rounded-full pointer-events-none shadow-sm"
                    style={{ left: `calc(${ind.level * 100}% - 5px)` }}
                  />
                </div>
              ) : (
                <div className="relative h-[2px] bg-gray-200 rounded-sm mt-1">
                  <div
                    className="h-[2px] bg-[#1f2937] rounded-sm pointer-events-none"
                    style={{ width: `${ind.level * 100}%` }}
                  />
                  <div
                    className="absolute top-[-3px] w-2 h-2 bg-[#1f2937] rounded-full pointer-events-none"
                    style={{ left: `calc(${ind.level * 100}% - 4px)` }}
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
