import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { DatePeriodField } from '../canvas/DatePeriodField';
import { nanoid } from 'nanoid';

/**
 * Additional Experience
 * ----------------------------------------------------------------------
 * A secondary work-history section (freelance work, earlier roles,
 * side projects run like a job, etc.) that sits alongside the primary
 * "Experience" section without competing with it for the same label.
 * Mirrors ExperienceEntry's shape 1:1 so data can be copy/moved between
 * the two sections if the user reorders their career story.
 */
export const AdditionalExperienceSection = ({
  data, onChange, activeSection, activeEntry, setActiveEntry,
  labels, onLabelChange, onSectionClick, sectionOrder, onSectionsChange,
  isPreviewMode = false, isAtsMode = true,
  removeSection, moveEntryByIndex, deleteEntryByIndex, reorderEntryByIndex,
  datePickerId, openDatePicker, closeDatePicker,
}: SectionProps) => {
  // const up = (patch: any) => onChange({ ...data, ...patch } as any);
  // const setLabel = (key: string, v: string) => onLabelChange(key, v);
  const entries = data.additionalExperience || [];

  type SectionData = Parameters<SectionProps['onChange']>[0];
  type ExperienceEntry = (typeof entries)[number];

  const up = (patch: Partial<SectionData>) => {
    onChange({ ...data, ...patch });
  };

  const setLabel = (key: string, v: string) => onLabelChange(key, v);

  const entryUp = (i: number, p: Partial<ExperienceEntry>) => {
    const arr = [...entries];
    arr[i] = { ...arr[i], ...p };
    up({ additionalExperience: arr });
  };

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

  // const entries = data.additionalExperience || [];

  // const entryUp = (i: number, p: any) => {
  //   const arr = [...entries];
  //   arr[i] = { ...arr[i], ...p };
  //   up({ additionalExperience: arr });
  // };

  const addEntry = () => up({
    additionalExperience: [
      ...entries,
      {
        id: nanoid(),
        company: '',
        title: '',
        location: '',
        datePeriod: '',
        bullets: [''],
      },
    ],
  });

  return (
    <div className={secCls('additionalExperience')} onClick={() => onSectionClick('additionalExperience')}>
      <SecHead
        label={labels.additionalExperience || 'Additional Experience'}
        onChange={v => setLabel('additionalExperience', v)}
      />
      {activeSection === 'additionalExperience' && (
        <Toolbar
          onAdd={addEntry}
          onSettings={() => { }}
          showCal={true}
          onCalendar={() => {
            if (activeEntry) openDatePicker(activeEntry);
          }}
          onMoveUp={() => moveSection('additionalExperience', -1)}
          onMoveDown={() => moveSection('additionalExperience', 1)}
          onDeleteSection={() => removeSection('additionalExperience')}
          isFirst={sectionOrder.indexOf('additionalExperience') === 0}
          isLast={sectionOrder.indexOf('additionalExperience') === sectionOrder.length - 1}
        />
      )}
      <div className="space-y-3">
        {entries.map((exp, i) => (
          <Entry
            key={exp.id}
            id={exp.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveEntryByIndex('additionalExperience', i, -1)}
            onMoveDown={() => moveEntryByIndex('additionalExperience', i, 1)}
            onDelete={() => deleteEntryByIndex('additionalExperience', i)}
            canDelete={true}
            arrKey="additionalExperience"
            onReorder={(f, t) => reorderEntryByIndex('additionalExperience', f, t)}
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === entries.length - 1}
            onAddEntry={addEntry}
            onDateOpen={() => openDatePicker(exp.id)}
          >
            <div className="w-full">
              {/* Title · Company — Date period */}
              <div className="flex items-baseline justify-between mb-0.5">
                <div className="flex items-baseline gap-1.5 flex-1 min-w-0">
                  <Editable
                    value={exp.title}
                    onChange={v => entryUp(i, { title: v })}
                    placeholder="Title"
                    className="text-[11px] font-bold text-gray-800"
                  />
                  <span className="text-[10px] text-gray-400 shrink-0">·</span>
                  <Editable
                    value={exp.company}
                    onChange={v => entryUp(i, { company: v })}
                    placeholder="Company Name"
                    className="text-[10px] text-gray-600"
                  />
                </div>
                <div className="shrink-0 ml-3">
                  <DatePeriodField
                    value={exp.datePeriod}
                    onChange={v => entryUp(i, { datePeriod: v })}
                    pickerOpen={datePickerId === exp.id}
                    onOpenPicker={() => openDatePicker(exp.id)}
                    onClosePicker={closeDatePicker}
                    onConfirm={v => entryUp(i, { datePeriod: v })}
                  />
                </div>
              </div>

              {/* Location */}
              <Editable
                value={exp.location}
                onChange={v => entryUp(i, { location: v })}
                placeholder="Location"
                className="text-[9px] text-gray-400 block mb-1"
              />

              {/* Bullets */}
              <ul className="list-disc pl-4 space-y-0.5">
                {(exp.bullets && exp.bullets.length > 0
                  ? exp.bullets
                  : ['Highlight your accomplishments, using numbers if possible.']
                ).map((b, bi) => (
                  <li key={bi} className="relative">
                    <Editable
                      value={b}
                      onChange={v => {
                        const bl = [...(exp.bullets || [''])];
                        bl[bi] = v;
                        entryUp(i, { bullets: bl });
                      }}
                      multiline
                      placeholder="Highlight your accomplishments, using numbers if possible."
                      className="text-[10px] text-gray-600 leading-relaxed block w-full"
                    />
                    {activeEntry === exp.id && !isPreviewMode && (exp.bullets?.length || 0) > 1 && (
                      <button
                        onClick={evt => {
                          evt.stopPropagation();
                          const nextBl = [...exp.bullets];
                          nextBl.splice(bi, 1);
                          entryUp(i, { bullets: nextBl });
                        }}
                        className="absolute -right-5 top-0 w-4 h-4 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 flex items-center justify-center transition-colors text-[12px]"
                      >
                        ×
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              {activeEntry === exp.id && !isPreviewMode && (
                <button
                  onClick={evt => {
                    evt.stopPropagation();
                    entryUp(i, { bullets: [...(exp.bullets || []), 'New highlight'] });
                  }}
                  className="text-[10px] text-brand-green hover:underline mt-1 inline-block ml-4"
                >
                  + Add line
                </button>
              )}
            </div>
          </Entry>
        ))}
      </div>
    </div>
  );
};