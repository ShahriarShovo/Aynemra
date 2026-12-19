
import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { nanoid } from 'nanoid';
import { ResumeData } from '../../types';

export const LanguagesSection = ({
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

  const langs = data.languages || [];

  type LanguageItem = (typeof langs)[number];

  const langUp = (
    i: number,
    patch: Partial<LanguageItem>
  ) => {
    const arr = [...langs];
    arr[i] = { ...arr[i], ...patch };
    up({ languages: arr });
  };

  const addLanguage = () => {
    up({
      languages: [
        ...langs,
        {
          id: nanoid(),
          name: 'Language',
          level: 5,
          label: 'Proficient'
        }
      ]
    });
  };

  return (
    <div
      className={secCls('languages')}
      onClick={() => clickSection('languages')}
    >
      <SecHead
        label={labels.languages || 'Languages'}
        onChange={v => setLabel('languages', v)}
      />

      {activeSection === 'languages' && (
        <Toolbar
          onAdd={addLanguage}
          onSettings={() => { }}
          showCal={false}
          onMoveUp={() => moveSection('languages', -1)}
          onMoveDown={() => moveSection('languages', 1)}
          onDeleteSection={() => removeSection('languages')}
          isFirst={sectionOrder.indexOf('languages') === 0}
          isLast={sectionOrder.indexOf('languages') === sectionOrder.length - 1}
        />
      )}

      <div className="grid grid-cols-3 gap-5">
        {langs.map((l, i) => (
          <Entry
            key={l.id}
            id={l.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveEntryByIndex('languages', i, -1)}
            onMoveDown={() => moveEntryByIndex('languages', i, 1)}
            onDelete={() => deleteEntryByIndex('languages', i)}
            canDelete={true}
            arrKey="languages"
            onReorder={(f, t) => reorderEntryByIndex('languages', f, t)}
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === langs.length - 1}
            onAddEntry={addLanguage}
          >
            <div>
              <div className="flex items-baseline gap-1.5">
                <Editable
                  value={l.name}
                  onChange={v => langUp(i, { name: v })}
                  placeholder="Language"
                  className="text-[12px] font-bold text-gray-800"
                />

                <Editable
                  value={l.label}
                  onChange={v => langUp(i, { label: v })}
                  placeholder="Proficiency"
                  className="text-[11px] text-gray-500"
                />
              </div>

              <div className="flex gap-[3px] mt-1">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={(e) => {
                      if (!isPreviewMode) {
                        e.stopPropagation();
                        langUp(i, { level: lvl });
                      }
                    }}
                    className={`w-[7px] h-[7px] rounded-full transition-colors ${lvl <= l.level
                        ? 'bg-brand-green'
                        : 'bg-gray-300'
                      }`}
                  />
                ))}
              </div>
            </div>
          </Entry>
        ))}
      </div>
    </div>
  );
};
