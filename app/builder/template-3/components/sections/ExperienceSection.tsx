
import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { DatePeriodField } from '../canvas/DatePeriodField';
import { nanoid } from 'nanoid';

type SectionData = Parameters<SectionProps['onChange']>[0];
type ExperienceEntry = NonNullable<SectionData['experience']>[number];

export const ExperienceSection = ({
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
  datePickerId,
  openDatePicker,
  closeDatePicker
}: SectionProps) => {
  const up = (patch: Partial<SectionData>) =>
    onChange({ ...data, ...patch });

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

  const entries = data.experience || [];

  const expUp = (i: number, p: Partial<ExperienceEntry>) => {
    const arr = [...entries];
    arr[i] = { ...arr[i], ...p };
    up({ experience: arr });
  };

  const addEntry = () => up({
    experience: [
      ...entries,
      {
        id: nanoid(),
        company: 'Company Name',
        title: 'Title',
        location: 'Location',
        datePeriod: 'Date period',
        bullets: [
          'Highlight your accomplishments, using numbers if possible.'
        ],
      },
    ],
  });

  const addBullet = () => {
    const i = entries.findIndex(e => e.id === activeEntry);

    if (i >= 0) {
      const bullets = [...entries[i].bullets, 'New bullet point'];
      expUp(i, { bullets });
    }
  };

  return (
    <div
      className={secCls('experience')}
      onClick={() => clickSection('experience')}
    >
      <SecHead
        label={labels.experience}
        onChange={v => setLabel('experience', v)}
      />

      {activeSection === 'experience' && (
        <Toolbar
          onAdd={addEntry}
          onAddBullet={addBullet}
          onSettings={() => { }}
          hasActiveEntry={!!activeEntry}
          showCal={false}
          onMoveUp={() => moveSection('experience', -1)}
          onMoveDown={() => moveSection('experience', 1)}
          isFirst={sectionOrder.indexOf('experience') === 0}
          isLast={sectionOrder.indexOf('experience') === sectionOrder.length - 1}
        />
      )}

      {entries.map((exp, i) => (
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
          arrKey="experience"
          onReorder={(from, to) =>
            reorderEntryByIndex('experience', from, to)
          }
          isPreviewMode={isPreviewMode}
          isFirst={i === 0}
          isLast={i === entries.length - 1}
          onAddEntry={addEntry}
        >
          <div>
            <div className="flex justify-between items-baseline gap-2">
              <Editable
                value={exp.company}
                onChange={v => expUp(i, { company: v })}
                placeholder="Company Name"
                showFocusLine
                className="text-[12px] font-bold text-brand-green flex-1 min-w-0"
              />

              <Editable
                value={exp.location}
                onChange={v => expUp(i, { location: v })}
                placeholder="Location"
                showFocusLine
                className="text-[11px] text-gray-500 shrink-0 text-right"
              />
            </div>

            <div className="flex justify-between items-baseline gap-2">
              <Editable
                value={exp.title}
                onChange={v => expUp(i, { title: v })}
                placeholder="Title"
                showFocusLine
                className="text-[12px] text-gray-800 font-semibold flex-1 min-w-0"
              />

              <DatePeriodField
                value={exp.datePeriod}
                onChange={v => expUp(i, { datePeriod: v })}
                pickerOpen={datePickerId === exp.id}
                onOpenPicker={() => openDatePicker(exp.id)}
                onClosePicker={closeDatePicker}
                onConfirm={v => expUp(i, { datePeriod: v })}
              />
            </div>
          </div>

          {exp.bullets.map((b, bi) => (
            <div key={bi} className="flex gap-1 mt-0.5 items-start">
              <span className="text-[11px] text-gray-500 shrink-0 mt-px">•</span>

              <Editable
                value={b}
                onChange={v => {
                  const bullets = [...exp.bullets];
                  bullets[bi] = v;
                  expUp(i, { bullets });
                }}
                multiline
                placeholder="Highlight your accomplishments, using numbers if possible."
                className="text-[12px] text-gray-700 flex-1 leading-relaxed"
              />
            </div>
          ))}
        </Entry>
      ))}
    </div>
  );
};
