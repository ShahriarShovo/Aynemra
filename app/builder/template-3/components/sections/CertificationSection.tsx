
import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { nanoid } from 'nanoid';

type SectionData = Parameters<SectionProps['onChange']>[0];
type CertificationEntry = NonNullable<SectionData['certification']>[number];

export const CertificationSection = ({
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
  moveEntryByIndex,
  deleteEntryByIndex,
  reorderEntryByIndex,
}: SectionProps) => {
  const up = (patch: Partial<SectionData>) =>
    onChange({ ...data, ...patch });

  const clickSection = (id: string) => onSectionClick(id);
  const setLabel = (key: string, v: string) => onLabelChange(key, v);

  const secCls = (id: string) => `sec-wrapper relative transition-all ${
    isPreviewMode
      ? 'p-0'
      : `rounded-xl border-2 min-h-[50px] p-3 ${
          activeSection === id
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

  const entries = data.certification || [];

  const certUp = (i: number, p: Partial<CertificationEntry>) => {
    const arr = [...entries];
    arr[i] = { ...arr[i], ...p };
    up({ certification: arr });
  };

  const addEntry = () => up({
    certification: [
      ...entries,
      {
        id: nanoid(),
        courseTitle: 'Course Title',
        institution: 'Which institution provided the course?',
      },
    ],
  });

  return (
    <div
      className={secCls('certification')}
      onClick={() => clickSection('certification')}
    >
      <SecHead
        label={labels.certification}
        onChange={v => setLabel('certification', v)}
      />

      {activeSection === 'certification' && (
        <Toolbar
          onAdd={addEntry}
          onSettings={() => {}}
          showCal={false}
          onMoveUp={() => moveSection('certification', -1)}
          onMoveDown={() => moveSection('certification', 1)}
          isFirst={sectionOrder.indexOf('certification') === 0}
          isLast={sectionOrder.indexOf('certification') === sectionOrder.length - 1}
        />
      )}

      {entries.map((c, i) => (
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
          onReorder={(from, to) =>
            reorderEntryByIndex('certification', from, to)
          }
          isPreviewMode={isPreviewMode}
          isFirst={i === 0}
          isLast={i === entries.length - 1}
          onAddEntry={addEntry}
        >
          <div className="flex items-center gap-1.5 flex-wrap">
            <Editable
              value={c.courseTitle}
              onChange={v => certUp(i, { courseTitle: v })}
              placeholder="Course Title"
              className="text-[12px] text-brand-green font-semibold"
            />

            <span className="text-[12px] text-gray-400">—</span>

            <Editable
              value={c.institution}
              onChange={v => certUp(i, { institution: v })}
              placeholder="Which institution provided the course?"
              className="text-[12px] text-gray-700"
            />
          </div>
        </Entry>
      ))}
    </div>
  );
};
