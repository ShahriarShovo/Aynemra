import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { DatePeriodField } from '../canvas/DatePeriodField';
import { nanoid } from 'nanoid';
import { CustomSection, CustomSectionEntry, ResumeData } from '../../types';

interface CustomSectionProps extends SectionProps {
  section: CustomSection;
}

export const CustomSectionRenderer = ({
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
  datePickerId,
  openDatePicker,
  closeDatePicker,
  section,
}: CustomSectionProps) => {
  const up = (patch: Partial<ResumeData>) => onChange({ ...data, ...patch });
  const clickSection = (id: string) => onSectionClick(id);
  const setLabel = (key: string, v: string) => onLabelChange(key, v);

  const secCls = (id: string) => `sec-wrapper relative transition-all duration-200 ${
    !isPreviewMode
      ? `rounded-xl border-2 min-h-[50px] p-3 ${
          activeSection === id
            ? 'border-brand-green bg-green-50/10 shadow-sm'
            : 'border-dashed border-gray-200 hover:border-brand-green/30 hover:bg-gray-50/50'
        }`
      : 'p-0'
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

  const sidx = (data.customSections || []).findIndex(s => s.id === section.id);
  if (sidx === -1) return null;

  const custUp = (i: number, p: Partial<CustomSectionEntry>) => {
    const nextCusts = [...(data.customSections || [])];
    const nextEntries = [...nextCusts[sidx].entries];
    nextEntries[i] = { ...nextEntries[i], ...p };
    nextCusts[sidx] = { ...nextCusts[sidx], entries: nextEntries };
    up({ customSections: nextCusts });
  };

  const addCustEntry = () => {
    const nextCusts = [...(data.customSections || [])];
    nextCusts[sidx] = {
      ...nextCusts[sidx],
      entries: [
        ...nextCusts[sidx].entries,
        {
          id: nanoid(),
          title: 'Title',
          datePeriod: section.fields.date ? 'Date' : undefined,
          icon: section.fields.icon ? '◈' : undefined,
          bullets: section.fields.description ? ['Description'] : [],
        },
      ],
    };
    up({ customSections: nextCusts });
  };

  const deleteCustEntry = (i: number) => {
    const nextCusts = [...(data.customSections || [])];
    const nextEntries = [...nextCusts[sidx].entries];
    nextEntries.splice(i, 1);
    nextCusts[sidx] = { ...nextCusts[sidx], entries: nextEntries };
    up({ customSections: nextCusts });
  };

  const moveCustEntry = (i: number, dir: -1 | 1) => {
    const toIndex = i + dir;
    const nextCusts = [...(data.customSections || [])];
    const nextEntries = [...nextCusts[sidx].entries];
    if (toIndex < 0 || toIndex >= nextEntries.length) return;
    const [moved] = nextEntries.splice(i, 1);
    nextEntries.splice(toIndex, 0, moved);
    nextCusts[sidx] = { ...nextCusts[sidx], entries: nextEntries };
    up({ customSections: nextCusts });
  };

  const reorderCustEntry = (from: number, to: number) => {
    if (from === to) return;
    const nextCusts = [...(data.customSections || [])];
    const nextEntries = [...nextCusts[sidx].entries];
    if (from < 0 || from >= nextEntries.length || to < 0 || to >= nextEntries.length) return;
    const [moved] = nextEntries.splice(from, 1);
    nextEntries.splice(to, 0, moved);
    nextCusts[sidx] = { ...nextCusts[sidx], entries: nextEntries };
    up({ customSections: nextCusts });
  };

  return (
    <div className={secCls(section.id)} onClick={() => clickSection(section.id)}>
      <SecHead
        label={labels[section.id] || section.label}
        onChange={v => setLabel(section.id, v)}
      />
      {activeSection === section.id && (
        <Toolbar
          onAdd={addCustEntry}
          onSettings={() => {}}
          showCal={false}
          onMoveUp={() => moveSection(section.id, -1)}
          onMoveDown={() => moveSection(section.id, 1)}
          onDeleteSection={() => removeSection(section.id)}
          isFirst={sectionOrder.indexOf(section.id) === 0}
          isLast={sectionOrder.indexOf(section.id) === sectionOrder.length - 1}
        />
      )}
      <div className={`mt-2 ${
        !section.fields.description
          ? 'grid grid-cols-3 gap-2'
          : 'space-y-3'
      }`}>
        {section.entries.map((e: CustomSectionEntry, i: number) => (
          <Entry
            key={e.id}
            id={e.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveCustEntry(i, -1)}
            onMoveDown={() => moveCustEntry(i, 1)}
            onDelete={() => deleteCustEntry(i)}
            canDelete={true}
            arrKey={`custom-${section.id}`}
            onReorder={(f, t) => reorderCustEntry(f, t)}
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === section.entries.length - 1}
            onAddEntry={addCustEntry}
          >
            <div className="w-full">
              <div className={`flex items-baseline w-full ${
                section.fields.date ? 'justify-between' : ''
              }`}>
                <div className={`flex items-center gap-1.5 min-w-0 ${
                  section.fields.description || section.fields.date ? 'flex-1 mr-4' : ''
                }`}>
                  {section.fields.icon && (
                    <span className="text-[12px] text-[#E85C2C] shrink-0 leading-none">
                      <Editable
                        value={e.icon || '◈'}
                        onChange={v => custUp(i, { icon: v })}
                        placeholder="◈"
                      />
                    </span>
                  )}
                  {section.fields.title && (
                    <Editable
                      value={e.title}
                      onChange={v => custUp(i, { title: v })}
                      placeholder="Title"
                      className={`text-[11px] font-bold text-gray-800 ${
                        section.fields.description || section.fields.date ? 'flex-1' : ''
                      }`}
                    />
                  )}
                </div>
                {section.fields.date && (
                  <div className="shrink-0 text-right">
                    <DatePeriodField
                      value={e.datePeriod || 'Date'}
                      onChange={v => custUp(i, { datePeriod: v })}
                      pickerOpen={datePickerId === e.id}
                      onOpenPicker={() => openDatePicker(e.id)}
                      onClosePicker={closeDatePicker}
                      onConfirm={v => custUp(i, { datePeriod: v })}
                    />
                  </div>
                )}
              </div>

              {section.fields.description && (
                <div
                  className={`text-[10px] text-gray-600 leading-relaxed mt-1 ${
                    section.fields.icon ? 'ml-[18px]' : ''
                  }`}
                >
                  {(e.bullets && e.bullets.length > 0 ? e.bullets : ['Description']).map(
                    (b: string, bi: number) => (
                      <div key={bi} className="relative w-full">
                        <Editable
                          value={b}
                          onChange={v => {
                            const bl = [...(e.bullets || [''])];
                            bl[bi] = v;
                            custUp(i, { bullets: bl });
                          }}
                          multiline
                          placeholder="Description"
                          className="text-[10px] text-gray-600 leading-relaxed block w-full"
                        />
                        {activeEntry === e.id && !isPreviewMode && (e.bullets?.length || 0) > 1 && (
                          <button
                            onClick={evt => {
                              evt.stopPropagation();
                              const nextBl = [...e.bullets];
                              nextBl.splice(bi, 1);
                              custUp(i, { bullets: nextBl });
                            }}
                            className="absolute -right-5 top-0 w-4 h-4 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 flex items-center justify-center transition-colors text-[12px]"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    )
                  )}
                  {activeEntry === e.id && !isPreviewMode && (
                    <button
                      onClick={evt => {
                        evt.stopPropagation();
                        custUp(i, { bullets: [...(e.bullets || []), 'Description'] });
                      }}
                      className="text-[10px] text-brand-green hover:underline mt-1 inline-block"
                    >
                      + Add line
                    </button>
                  )}
                </div>
              )}
            </div>
          </Entry>
        ))}
      </div>
    </div>
  );
};
