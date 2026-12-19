
import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { nanoid } from 'nanoid';

type SectionData = Parameters<SectionProps['onChange']>[0];
type AwardEntry = NonNullable<SectionData['awards']>[number];

export const AwardsSection = ({
  data, onChange, activeSection, activeEntry, setActiveEntry,
  labels, onLabelChange, onSectionClick, sectionOrder, onSectionsChange,
  isPreviewMode = false, isAtsMode = true,
  removeSection, moveEntryByIndex, deleteEntryByIndex, reorderEntryByIndex,
}: SectionProps) => {
  const up = (patch: Partial<SectionData>) =>
    onChange({ ...data, ...patch });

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

  const entries = data.awards || [];

  const entryUp = (i: number, p: Partial<AwardEntry>) => {
    const arr = [...entries];
    arr[i] = { ...arr[i], ...p };
    up({ awards: arr });
  };

  const addEntry = () =>
    up({
      awards: [
        ...entries,
        { id: nanoid(), title: '', issuer: '', date: '' },
      ],
    });

  return (
    <div className={secCls('awards')} onClick={() => onSectionClick('awards')}>
      <SecHead label={labels.awards || 'Awards'} onChange={v => setLabel('awards', v)} />

      {activeSection === 'awards' && (
        <Toolbar
          onAdd={addEntry}
          onSettings={() => { }}
          showCal={false}
          onMoveUp={() => moveSection('awards', -1)}
          onMoveDown={() => moveSection('awards', 1)}
          onDeleteSection={() => removeSection('awards')}
          isFirst={sectionOrder.indexOf('awards') === 0}
          isLast={sectionOrder.indexOf('awards') === sectionOrder.length - 1}
        />
      )}

      <div className="grid grid-cols-3 gap-2">
        {entries.map((aw, i) => (
          <Entry
            key={aw.id}
            id={aw.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveEntryByIndex('awards', i, -1)}
            onMoveDown={() => moveEntryByIndex('awards', i, 1)}
            onDelete={() => deleteEntryByIndex('awards', i)}
            canDelete={true}
            arrKey="awards"
            onReorder={(f, t) => reorderEntryByIndex('awards', f, t)}
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === entries.length - 1}
            onAddEntry={addEntry}
          >
            {/* card-style award entry */}
            <div className="flex flex-col gap-[2px] px-2 py-[6px] border border-gray-200 rounded-[3px] bg-white h-full">
              {/* Trophy icon + title */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-amber-500">🏆</span>
                <Editable
                  value={aw.title}
                  onChange={v => entryUp(i, { title: v })}
                  placeholder="Award Title"
                  className="text-[10px] font-bold text-gray-800 leading-tight"
                />
              </div>
              {/* issuer */}
              <Editable
                value={aw.issuer}
                onChange={v => entryUp(i, { issuer: v })}
                placeholder="Issuer"
                className="text-[9px] text-gray-500 leading-tight pl-[19px]"
              />
              {/* date */}
              <Editable
                value={aw.date}
                onChange={v => entryUp(i, { date: v })}
                placeholder="Year"
                className="text-[9px] text-gray-400 leading-tight pl-[19px]"
              />
            </div>
          </Entry>
        ))}
      </div>
    </div>
  );
};
