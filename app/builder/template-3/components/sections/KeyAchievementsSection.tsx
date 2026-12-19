
import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { nanoid } from 'nanoid';
import { ResumeData } from '../../types';

export const KeyAchievementsSection = ({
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

  const achievements = data.keyAchievements || [];

  type AchievementItem = (typeof achievements)[number];

  const achUp = (
    i: number,
    patch: Partial<AchievementItem>
  ) => {
    const arr = [...achievements];
    arr[i] = { ...arr[i], ...patch };
    up({ keyAchievements: arr });
  };

  const addAchievement = () => {
    up({
      keyAchievements: [
        ...achievements,
        {
          id: nanoid(),
          title: 'Your Achievement',
          description: 'Describe what you did and the impact it had.'
        }
      ]
    });
  };

  return (
    <div
      className={secCls('keyAchievements')}
      onClick={() => clickSection('keyAchievements')}
    >
      <SecHead
        label={labels.keyAchievements}
        onChange={v => setLabel('keyAchievements', v)}
      />

      {activeSection === 'keyAchievements' && (
        <Toolbar
          onAdd={addAchievement}
          onSettings={() => { }}
          showCal={false}
          onMoveUp={() => moveSection('keyAchievements', -1)}
          onMoveDown={() => moveSection('keyAchievements', 1)}
          isFirst={sectionOrder.indexOf('keyAchievements') === 0}
          isLast={sectionOrder.indexOf('keyAchievements') === sectionOrder.length - 1}
        />
      )}

      <div className="grid grid-cols-3 gap-2">
        {achievements.map((a, i) => (
          <Entry
            key={a.id}
            id={a.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveEntryByIndex('keyAchievements', i, -1)}
            onMoveDown={() => moveEntryByIndex('keyAchievements', i, 1)}
            onDelete={() => deleteEntryByIndex('keyAchievements', i)}
            canDelete={true}
            arrKey="keyAchievements"
            onReorder={(from, to) =>
              reorderEntryByIndex('keyAchievements', from, to)
            }
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === achievements.length - 1}
            onAddEntry={addAchievement}
          >
            <div>
              <Editable
                value={a.title}
                onChange={v => achUp(i, { title: v })}
                placeholder="Your Achievement"
                className="text-[12px] font-bold text-gray-800 block"
              />

              <Editable
                value={a.description}
                onChange={v => achUp(i, { description: v })}
                multiline
                placeholder="Describe the impact."
                className="text-[11px] text-gray-600 block leading-relaxed mt-0.5"
              />
            </div>
          </Entry>
        ))}
      </div>
    </div>
  );
};
