import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { DatePeriodField } from '../canvas/DatePeriodField';
import { nanoid } from 'nanoid';

export const EducationSection = ({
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
  designSettings,
  removeSection,
  moveEntryByIndex,
  deleteEntryByIndex,
  reorderEntryByIndex,
  datePickerId,
  openDatePicker,
  closeDatePicker
}: SectionProps) => {
  const up = (patch: any) => onChange({ ...data, ...patch } as any);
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
    const eduUp = (i: number, p: any) => { const arr = [...(data.education || [])]; arr[i] = { ...arr[i], ...p }; up({ education: arr }); };

return (
<div className={secCls('education')} onClick={() => clickSection('education')}>
      <SecHead label={labels.education} onChange={v => setLabel('education', v)} />
      {activeSection === 'education' && (
        <Toolbar
          onAdd={() => up({ education: [...data.education, { id: nanoid(), school: 'School or University', degree: 'Degree and Field of Study', location: 'Location', datePeriod: 'Date period' }] })}
          onSettings={() => { }}
          hasActiveEntry={!!activeEntry}
          showCal={false}
          onMoveUp={() => moveSection('education', -1)}
          onMoveDown={() => moveSection('education', 1)}
          isFirst={sectionOrder.indexOf('education') === 0}
          isLast={sectionOrder.indexOf('education') === sectionOrder.length - 1}
        />
      )}
      {data.education.map((edu, i) => (
        <Entry
          key={edu.id}
          id={edu.id}
          index={i}
          active={activeEntry}
          onActivate={setActiveEntry}
          onMoveUp={() => moveEntryByIndex('education', i, -1)}
          onMoveDown={() => moveEntryByIndex('education', i, 1)}
          onDelete={() => deleteEntryByIndex('education', i)}
          canDelete={true}
          arrKey="education"
          onReorder={(from, to) => reorderEntryByIndex('education', from, to)}
          isPreviewMode={isPreviewMode}
          isFirst={i === 0}
          isLast={i === data.education.length - 1}
          onAddEntry={() => up({ education: [...data.education, { id: nanoid(), school: 'School or University', degree: 'Degree and Field of Study', location: 'Location', datePeriod: 'Date period' }] })}
        >
          <div>
            <div className="flex justify-between items-baseline gap-2">
              <Editable value={edu.school} onChange={v => eduUp(i, { school: v })} placeholder="School or University" showFocusLine className="text-[12px] font-bold text-brand-green flex-1 min-w-0" />
              <Editable value={edu.location} onChange={v => eduUp(i, { location: v })} placeholder="Location" showFocusLine className="text-[11px] text-gray-500 shrink-0 text-right" />
            </div>
            <div className="flex justify-between items-baseline gap-2">
              <Editable value={edu.degree} onChange={v => eduUp(i, { degree: v })} placeholder="Degree and Field of Study" showFocusLine className="text-[12px] text-gray-800 font-semibold flex-1 min-w-0" />
              <DatePeriodField
                value={edu.datePeriod}
                onChange={v => eduUp(i, { datePeriod: v })}
                pickerOpen={datePickerId === edu.id}
                onOpenPicker={() => openDatePicker(edu.id)}
                onClosePicker={closeDatePicker}
                onConfirm={v => eduUp(i, { datePeriod: v })}
              />
            </div>
          </div>
        </Entry>
      ))}
    </div>
  )
};
