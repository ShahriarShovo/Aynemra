
import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { DatePeriodField } from '../canvas/DatePeriodField';
import { nanoid } from 'nanoid';
import { ResumeData } from '../../types';

export const ProjectsSection = ({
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

  const projects = data.projects || [];

  type ProjectItem = (typeof projects)[number];

  const projUp = (
    i: number,
    patch: Partial<ProjectItem>
  ) => {
    const arr = [...projects];
    arr[i] = { ...arr[i], ...patch };
    up({ projects: arr });
  };

  const addProject = () => {
    up({
      projects: [
        ...projects,
        {
          id: nanoid(),
          name: 'Project Name',
          location: 'Location',
          datePeriod: 'Date period',
          outcome: 'What was a successful outcome of your work?'
        }
      ]
    });
  };

  return (
    <div
      className={secCls('projects')}
      onClick={() => clickSection('projects')}
    >
      <SecHead
        label={labels.projects}
        onChange={v => setLabel('projects', v)}
      />

      {activeSection === 'projects' && (
        <Toolbar
          onAdd={addProject}
          onSettings={() => { }}
          showCal={false}
          onMoveUp={() => moveSection('projects', -1)}
          onMoveDown={() => moveSection('projects', 1)}
          isFirst={sectionOrder.indexOf('projects') === 0}
          isLast={sectionOrder.indexOf('projects') === sectionOrder.length - 1}
        />
      )}

      {projects.map((p, i) => (
        <Entry
          key={p.id}
          id={p.id}
          index={i}
          active={activeEntry}
          onActivate={setActiveEntry}
          onMoveUp={() => moveEntryByIndex('projects', i, -1)}
          onMoveDown={() => moveEntryByIndex('projects', i, 1)}
          onDelete={() => deleteEntryByIndex('projects', i)}
          canDelete={true}
          arrKey="projects"
          onReorder={(from, to) =>
            reorderEntryByIndex('projects', from, to)
          }
          isPreviewMode={isPreviewMode}
          isFirst={i === 0}
          isLast={i === projects.length - 1}
          onAddEntry={addProject}
        >
          <div>
            <div className="flex justify-between items-baseline gap-2">
              <Editable
                value={p.name}
                onChange={v => projUp(i, { name: v })}
                placeholder="Project Name"
                className="text-[12px] font-bold text-brand-green flex-1 min-w-0"
              />

              <Editable
                value={p.location}
                onChange={v => projUp(i, { location: v })}
                placeholder="Location"
                className="text-[11px] text-gray-500 shrink-0 text-right"
              />
            </div>

            <div className="flex justify-end">
              <DatePeriodField
                value={p.datePeriod}
                onChange={v => projUp(i, { datePeriod: v })}
                pickerOpen={datePickerId === p.id}
                onOpenPicker={() => openDatePicker(p.id)}
                onClosePicker={closeDatePicker}
                onConfirm={v => projUp(i, { datePeriod: v })}
              />
            </div>
          </div>

          <div className="flex gap-1 mt-0.5 items-start">
            <span className="text-[11px] text-gray-500 shrink-0 mt-px">
              •
            </span>

            <Editable
              value={p.outcome}
              onChange={v => projUp(i, { outcome: v })}
              multiline
              placeholder="What was a successful outcome?"
              className="text-[12px] text-gray-700 flex-1 leading-relaxed"
            />
          </div>
        </Entry>
      ))}
    </div>
  );
};
