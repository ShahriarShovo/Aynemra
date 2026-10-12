import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { DatePeriodField } from '../canvas/DatePeriodField';
import { nanoid } from 'nanoid';

export const SummarySection = ({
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
  designSettings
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
  const setDatePickerId = (id: string | null) => { /* Ignore for now, implemented inside sections if needed */ };

return (
      <div className={secCls('summary')} onClick={() => clickSection('summary')}>
        <SecHead data-page-breakable label={labels.summary} onChange={v => setLabel('summary', v)} />
        {activeSection === 'summary' && !isPreviewMode && <Toolbar onAdd={() => { }} onSettings={() => { }} showCal={false} onMoveUp={() => moveSection('summary', -1)} onMoveDown={() => moveSection('summary', 1)} isFirst={sectionOrder.indexOf('summary') === 0} isLast={sectionOrder.indexOf('summary') === sectionOrder.length - 1} />}

        <div data-page-breakable className={`${isPreviewMode ? "" : `border rounded-md min-h-[50px] ${isAtsMode ? 'border-gray-200 bg-gray-50/60' : 'border-brand-green/40 bg-white'}`} px-3 py-2 mt-1`}>
          {isPreviewMode ? (
            <div className="block text-[12px] text-gray-700 leading-relaxed w-full whitespace-pre-wrap">
              {data.summary}
            </div>
          ) : (
            <Editable
              value={data.summary}
              onChange={v => up({ summary: v })}
              multiline
              placeholder="Write a concise professional summary tailored to the job you're applying for..."
              className="block text-[12px] text-gray-700 leading-relaxed w-full min-h-[40px]"
            />
          )}
        </div>
      </div>
    );
  
};
