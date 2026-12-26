import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { ResumeData } from '../../types';

export const SummarySection = ({
  data,
  onChange,
  activeSection,
  labels,
  onLabelChange,
  onSectionClick,
  sectionOrder,
  onSectionsChange,
  isPreviewMode = false,
  isAtsMode = true,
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

  return (
    <div className={secCls('summary')} onClick={() => clickSection('summary')}>
      <SecHead
        data-page-breakable
        label={labels.summary}
        onChange={v => setLabel('summary', v)}
      />

      {activeSection === 'summary' && !isPreviewMode && (
        <Toolbar
          onAdd={() => { }}
          onSettings={() => { }}
          showCal={false}
          onMoveUp={() => moveSection('summary', -1)}
          onMoveDown={() => moveSection('summary', 1)}
          isFirst={sectionOrder.indexOf('summary') === 0}
          isLast={sectionOrder.indexOf('summary') === sectionOrder.length - 1}
        />
      )}

      <div
        data-page-breakable
        // ring = box-shadow, তাই editor-এর box preview-এর চেয়ে বড় হয় না
        className={`rounded-md px-3 py-2 mt-1 ${isPreviewMode ? '' : `ring-1 ring-inset ${isAtsMode ? 'ring-gray-200 bg-gray-50/60' : 'ring-brand-green/40 bg-white'}`}`}
      >
        {isPreviewMode ? (
          <div className="t3-text block text-[12px] text-gray-700 leading-relaxed w-full whitespace-pre-wrap">
            {data.summary}
          </div>
        ) : (
          <Editable
            value={data.summary}
            onChange={v => up({ summary: v })}
            multiline
            placeholder="Write a concise professional summary tailored to the job you're applying for..."
            className="block text-[12px] text-gray-700 leading-relaxed w-full whitespace-pre-wrap"
          />
        )}
      </div>
    </div>
  );
};
