import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { DatePeriodField } from '../canvas/DatePeriodField';
import { nanoid } from 'nanoid';

export const InterestsSection = ({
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
    const intUp = (i: number, p: any) => { const arr = [...(data.interests || [])]; arr[i] = { ...arr[i], ...p }; up({ interests: arr }); };

const ints = data.interests || [];
    return (
      <div className={secCls('interests')} onClick={() => clickSection('interests')}>
        <SecHead label={labels.interests || 'Interests'} onChange={v => setLabel('interests', v)} />
        {activeSection === 'interests' && (
          <Toolbar
            onAdd={() => up({ interests: [...ints, { id: nanoid(), icon: '♥', text: 'Interest details' }] })}
            onSettings={() => { }}
            showCal={false}
            onMoveUp={() => moveSection('interests', -1)}
            onMoveDown={() => moveSection('interests', 1)}
            onDeleteSection={() => removeSection('interests')}
            isFirst={sectionOrder.indexOf('interests') === 0}
            isLast={sectionOrder.indexOf('interests') === sectionOrder.length - 1}
          />
        )}
        <div className="grid grid-cols-3 gap-2 mt-2">
          {ints.map((int, i) => (
            <Entry
              key={int.id} id={int.id} index={i} active={activeEntry} onActivate={setActiveEntry}
              onMoveUp={() => moveEntryByIndex('interests', i, -1)}
              onMoveDown={() => moveEntryByIndex('interests', i, 1)}
              onDelete={() => deleteEntryByIndex('interests', i)}
              canDelete={true}
              arrKey="interests"
              onReorder={(f, t) => reorderEntryByIndex('interests', f, t)}
              isPreviewMode={isPreviewMode}
              isFirst={i === 0} isLast={i === ints.length - 1}
              onAddEntry={() => up({ interests: [...ints, { id: nanoid(), icon: '♥', text: 'Interest details' }] })}
            >
              <div className="flex items-center gap-1.5">
                <Editable value={int.icon} onChange={v => intUp(i, { icon: v })} placeholder="♥" className="text-[12px] text-brand-green shrink-0" />
                <Editable value={int.text} onChange={v => intUp(i, { text: v })} placeholder="Interest details" className="text-[10px] text-gray-700" />
              </div>
            </Entry>
          ))}
        </div>
      </div>
    );
  
};
