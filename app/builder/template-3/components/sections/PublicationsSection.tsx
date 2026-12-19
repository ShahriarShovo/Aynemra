
import React from 'react';
import { SectionProps } from './types';
import { ResumeData } from '../../types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { DatePeriodField } from '../canvas/DatePeriodField';
import { nanoid } from 'nanoid';

export const PublicationsSection = ({
  data, onChange, activeSection, activeEntry, setActiveEntry,
  labels, onLabelChange, onSectionClick, sectionOrder, onSectionsChange,
  isPreviewMode = false, isAtsMode = true,
  removeSection, moveEntryByIndex, deleteEntryByIndex, reorderEntryByIndex,
  datePickerId, openDatePicker, closeDatePicker,
}: SectionProps) => {
  const up = (patch: Partial<ResumeData>) => {
    onChange({ ...data, ...patch });
  };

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

  const entries = data.publications || [];

  type PublicationItem = (typeof entries)[number];

  const entryUp = (i: number, patch: Partial<PublicationItem>) => {
    const arr = [...entries];
    arr[i] = { ...arr[i], ...patch };
    up({ publications: arr });
  };

  const addEntry = () => {
    up({
      publications: [
        ...entries,
        {
          id: nanoid(),
          company: '',
          url: '',
          datePeriod: '',
          articleName: '',
          authors: '',
          description: '',
        },
      ],
    });
  };

  return (
    <div className={secCls('publications')} onClick={() => onSectionClick('publications')}>
      <SecHead
        label={labels.publications || 'Publications'}
        onChange={v => setLabel('publications', v)}
      />

      {activeSection === 'publications' && (
        <Toolbar
          onAdd={addEntry}
          onSettings={() => { }}
          showCal={true}
          onCalendar={() => {
            if (activeEntry) openDatePicker(activeEntry);
          }}
          onMoveUp={() => moveSection('publications', -1)}
          onMoveDown={() => moveSection('publications', 1)}
          onDeleteSection={() => removeSection('publications')}
          isFirst={sectionOrder.indexOf('publications') === 0}
          isLast={sectionOrder.indexOf('publications') === sectionOrder.length - 1}
        />
      )}

      <div className="space-y-3">
        {entries.map((pub, i) => (
          <Entry
            key={pub.id}
            id={pub.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveEntryByIndex('publications', i, -1)}
            onMoveDown={() => moveEntryByIndex('publications', i, 1)}
            onDelete={() => deleteEntryByIndex('publications', i)}
            canDelete={true}
            arrKey="publications"
            onReorder={(f, t) => reorderEntryByIndex('publications', f, t)}
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === entries.length - 1}
            onAddEntry={addEntry}
            onDateOpen={() => openDatePicker(pub.id)}
          >
            {/* Full-width publication card */}
            <div className={`w-full px-3 py-2 rounded-[3px] border ${activeEntry === pub.id && !isPreviewMode ? 'border-brand-green/60' : 'border-gray-200'}`}>

              {/* Top row: company — url | date period */}
              <div className="flex items-baseline justify-between mb-1.5">
                <div className="flex items-baseline gap-1 flex-1 min-w-0">
                  <Editable
                    value={pub.company}
                    onChange={v => entryUp(i, { company: v })}
                    placeholder="Publishing Company / Journal"
                    className="text-[10px] text-gray-400 leading-tight"
                  />

                  <span className="text-[10px] text-gray-300 shrink-0">—</span>

                  <Editable
                    value={pub.url}
                    onChange={v => entryUp(i, { url: v })}
                    placeholder="URL"
                    className="text-[10px] text-brand-green leading-tight"
                  />
                </div>

                <div className="shrink-0 ml-3">
                  <DatePeriodField
                    value={pub.datePeriod}
                    onChange={v => entryUp(i, { datePeriod: v })}
                    pickerOpen={datePickerId === pub.id}
                    onOpenPicker={() => openDatePicker(pub.id)}
                    onClosePicker={closeDatePicker}
                    onConfirm={v => entryUp(i, { datePeriod: v })}
                  />
                </div>
              </div>

              {/* Article name — dark bold */}
              <Editable
                value={pub.articleName}
                onChange={v => entryUp(i, { articleName: v })}
                placeholder="Name of Article"
                className="text-[11px] font-bold text-gray-800 block mb-0.5"
              />

              {/* Authors — italic */}
              <Editable
                value={pub.authors}
                onChange={v => entryUp(i, { authors: v })}
                placeholder="Authors / Co-authors"
                className="text-[10px] italic text-gray-600 block mb-0.5"
              />

              {/* Description — gray */}
              <Editable
                value={pub.description}
                onChange={v => entryUp(i, { description: v })}
                placeholder="Publication Description"
                multiline
                className="text-[10px] text-gray-400 leading-relaxed block w-full"
              />

              {/* Bottom "+" add button */}
              {activeSection === 'publications' && !isPreviewMode && (
                <div className="flex justify-center mt-2">
                  <button
                    type="button"
                    onMouseDown={e => {
                      e.preventDefault();
                      e.stopPropagation();
                      addEntry();
                    }}
                    className="w-6 h-6 rounded-full bg-brand-green text-white flex items-center justify-center text-[14px] leading-none hover:opacity-80 transition-opacity shadow-sm"
                  >
                    +
                  </button>
                </div>
              )}
            </div>
          </Entry>
        ))}
      </div>
    </div>
  );
};
