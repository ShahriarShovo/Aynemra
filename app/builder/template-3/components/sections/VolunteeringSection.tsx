import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { DatePeriodField } from '../canvas/DatePeriodField';
import { nanoid } from 'nanoid';
import { ResumeData } from '../../types';

export const VolunteeringSection = ({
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
  datePickerId,
  openDatePicker,
  closeDatePicker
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

  const vols = data.volunteering || [];
  type VolunteeringItem = (typeof vols)[number];

  const volUp = (i: number, p: Partial<VolunteeringItem>) => {
    const arr = [...vols];

    if (!arr[i]) return;

    arr[i] = { ...arr[i], ...p };
    up({ volunteering: arr });
  };

  return (
    <div className={secCls('volunteering')} onClick={() => clickSection('volunteering')}>
      <SecHead
        label={labels.volunteering || 'Volunteering'}
        onChange={v => setLabel('volunteering', v)}
      />

      {activeSection === 'volunteering' && (
        <Toolbar
          onAdd={() => up({
            volunteering: [
              ...vols,
              {
                id: nanoid(),
                organization: 'Organization',
                title: 'Role',
                datePeriod: 'Date',
                description: 'Description'
              }
            ]
          })}
          onSettings={() => { }}
          showCal={false}
          onMoveUp={() => moveSection('volunteering', -1)}
          onMoveDown={() => moveSection('volunteering', 1)}
          onDeleteSection={() => removeSection('volunteering')}
          isFirst={sectionOrder.indexOf('volunteering') === 0}
          isLast={sectionOrder.indexOf('volunteering') === sectionOrder.length - 1}
        />
      )}

      <div className="flex flex-col gap-2 mt-2">
        {vols.map((v, i) => (
          <Entry
            key={v.id}
            id={v.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveEntryByIndex('volunteering', i, -1)}
            onMoveDown={() => moveEntryByIndex('volunteering', i, 1)}
            onDelete={() => deleteEntryByIndex('volunteering', i)}
            canDelete={true}
            arrKey="volunteering"
            onReorder={(f, t) => reorderEntryByIndex('volunteering', f, t)}
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === vols.length - 1}
            onAddEntry={() => up({
              volunteering: [
                ...vols,
                {
                  id: nanoid(),
                  organization: 'Organization',
                  title: 'Role',
                  datePeriod: 'Date',
                  description: 'Description'
                }
              ]
            })}
          >
            <div>
              <div className="flex justify-between items-baseline gap-2">
                <Editable
                  value={v.organization}
                  onChange={val => volUp(i, { organization: val })}
                  placeholder="Organization"
                  className="text-[11px] font-bold text-brand-green flex-1 min-w-0"
                />

                <DatePeriodField
                  value={v.datePeriod}
                  onChange={val => volUp(i, { datePeriod: val })}
                  pickerOpen={datePickerId === v.id}
                  onOpenPicker={() => openDatePicker(v.id)}
                  onClosePicker={closeDatePicker}
                  onConfirm={val => volUp(i, { datePeriod: val })}
                />
              </div>

              <Editable
                value={v.title}
                onChange={val => volUp(i, { title: val })}
                placeholder="Role"
                className="text-[10px] text-gray-800 font-semibold mt-0.5"
              />

              <div className="flex gap-1 mt-0.5 items-start">
                <span className="text-[10px] text-gray-500 shrink-0 mt-px">•</span>

                <Editable
                  value={v.description}
                  onChange={val => volUp(i, { description: val })}
                  multiline
                  placeholder="Description"
                  className="text-[10px] text-gray-600 flex-1 leading-relaxed"
                />
              </div>
            </div>
          </Entry>
        ))}
      </div>
    </div>
  );
};