import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { nanoid } from 'nanoid';
import { ResumeData } from '../../types';

export const StrengthsSection = ({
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
  removeSection,
  moveEntryByIndex,
  deleteEntryByIndex,
  reorderEntryByIndex,
}: SectionProps) => {
  const up = (patch: Partial<ResumeData>) => {
    onChange({ ...data, ...patch });
  };

  const clickSection = (id: string) => onSectionClick(id);
  const setLabel = (key: string, v: string) => onLabelChange(key, v);

  const secCls = (id: string) => `sec-wrapper relative transition-all ${isPreviewMode
    ? 'p-0'
    : `rounded-xl border-2 min-h-[50px] p-3 ${activeSection === id
      ? 'border-brand-green bg-green-50/10 shadow-sm'
      : 'border-dashed border-gray-200 hover:border-brand-green/30 hover:bg-gray-50/50'
    }`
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

  const strs = data.strengths || [];
  type StrengthItem = (typeof strs)[number];

  const strUp = (i: number, p: Partial<StrengthItem>) => {
    const arr = [...strs];

    if (!arr[i]) return;

    arr[i] = { ...arr[i], ...p };
    up({ strengths: arr });
  };

  return (
    <div className={secCls('strengths')} onClick={() => clickSection('strengths')}>
      <SecHead
        label={labels.strengths || 'Strengths'}
        onChange={v => setLabel('strengths', v)}
      />

      {activeSection === 'strengths' && (
        <Toolbar
          onAdd={() => up({
            strengths: [
              ...strs,
              { id: nanoid(), label: 'Strength', description: 'Description' },
            ],
          })}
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
            key={st.id}
            id={st.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveEntryByIndex('strengths', i, -1)}
            onMoveDown={() => moveEntryByIndex('strengths', i, 1)}
            onDelete={() => deleteEntryByIndex('strengths', i)}
            canDelete={true}
            arrKey="strengths"
            onReorder={(f, t) => reorderEntryByIndex('strengths', f, t)}
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === strs.length - 1}
            onAddEntry={() => up({
              strengths: [
                ...strs,
                { id: nanoid(), label: 'Strength', description: 'Description' },
              ],
            })}
          >
            <div className="flex gap-[5px] px-2 py-[6px] border border-gray-200 rounded-[3px] bg-white h-full relative">
              {activeEntry === st.id && !isPreviewMode && (
                <div className="absolute -inset-0.5 rounded border border-brand-green/40 pointer-events-none" />
              )}

              <div className="w-3 h-3 shrink-0 border-[1.2px] border-gray-800 rounded-sm flex items-center justify-center mt-[1px]">
                <span className="text-[8px] text-gray-800 font-bold">✓</span>
              </div>

              <div className="flex-1 min-w-0">
                <Editable
                  value={st.label}
                  onChange={v => strUp(i, { label: v })}
                  placeholder="Strength Name"
                  className="text-[12px] font-bold text-gray-800 block"
                />

                <Editable
                  value={st.description}
                  onChange={v => strUp(i, { description: v })}
                  multiline
                  placeholder="Description"
                  className="text-[10px] text-gray-500 leading-[1.3] mt-[2px] block"
                />
              </div>
            </div>
          </Entry>
        ))}
      </div>
    </div>
  );
};