
import React, { useState } from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { nanoid } from 'nanoid';

/**
 * Additional Skills
 * ----------------------------------------------------------------------
 * Grouped, chip-style skills (e.g. "Tools", "Languages", "Soft Skills")
 * distinct from the primary flat "Skills" list — for a second tier of
 * competencies the user wants visually separated (certifications-adjacent
 * tooling, secondary stacks, etc). Each group is a draggable entry; each
 * skill inside a group is an editable, removable chip with an inline
 * "+ Add skill" input that appears while the group is active.
 */
export const AdditionalSkillsSection = ({
  data, onChange, activeSection, activeEntry, setActiveEntry,
  labels, onLabelChange, onSectionClick, sectionOrder, onSectionsChange,
  isPreviewMode = false, isAtsMode = true,
  removeSection, moveEntryByIndex, deleteEntryByIndex, reorderEntryByIndex,
}: SectionProps) => {
  const [draftSkill, setDraftSkill] = useState<Record<string, string>>({});

  type SectionData = Parameters<SectionProps['onChange']>[0];
  type SkillGroup = NonNullable<SectionData['additionalSkills']>[number];

  const up = (patch: Partial<SectionData>) => {
    onChange({ ...data, ...patch });
  };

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

  const groups = data.additionalSkills || [];

  const groupUp = (i: number, p: Partial<SkillGroup>) => {
    const arr = [...groups];
    arr[i] = { ...arr[i], ...p };
    up({ additionalSkills: arr });
  };

  const addGroup = () => up({
    additionalSkills: [...groups, { id: nanoid(), label: '', skills: [] }],
  });

  const addSkillToGroup = (i: number) => {
    const val = (draftSkill[groups[i].id] || '').trim();
    if (!val) return;
    groupUp(i, { skills: [...(groups[i].skills || []), val] });
    setDraftSkill(d => ({ ...d, [groups[i].id]: '' }));
  };

  const removeSkillFromGroup = (i: number, si: number) => {
    const next = [...groups[i].skills];
    next.splice(si, 1);
    groupUp(i, { skills: next });
  };

  return (
    <div className={secCls('additionalSkills')} onClick={() => onSectionClick('additionalSkills')}>
      <SecHead
        label={labels.additionalSkills || 'Additional Skills'}
        onChange={v => setLabel('additionalSkills', v)}
      />
      {activeSection === 'additionalSkills' && (
        <Toolbar
          onAdd={addGroup}
          onSettings={() => { }}
          showCal={false}
          onMoveUp={() => moveSection('additionalSkills', -1)}
          onMoveDown={() => moveSection('additionalSkills', 1)}
          onDeleteSection={() => removeSection('additionalSkills')}
          isFirst={sectionOrder.indexOf('additionalSkills') === 0}
          isLast={sectionOrder.indexOf('additionalSkills') === sectionOrder.length - 1}
        />
      )}
      <div className="space-y-2.5">
        {groups.map((g, i) => (
          <Entry
            key={g.id}
            id={g.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveEntryByIndex('additionalSkills', i, -1)}
            onMoveDown={() => moveEntryByIndex('additionalSkills', i, 1)}
            onDelete={() => deleteEntryByIndex('additionalSkills', i)}
            canDelete={true}
            arrKey="additionalSkills"
            onReorder={(f, t) => reorderEntryByIndex('additionalSkills', f, t)}
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === groups.length - 1}
            onAddEntry={addGroup}
          >
            <div className="w-full">
              <Editable
                value={g.label}
                onChange={v => groupUp(i, { label: v })}
                placeholder="Category"
                className="text-[10px] font-bold text-gray-800 block mb-1 uppercase tracking-wide"
              />
              <div className="flex flex-wrap gap-1.5 items-center">
                {(g.skills || []).map((s, si) => (
                  <span
                    key={si}
                    className="group/chip inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-medium"
                    style={{ background: 'var(--theme-color-10, #eef9f5)', color: 'var(--theme-color, #2DC08D)' }}
                  >
                    <Editable
                      value={s}
                      onChange={v => {
                        const next = [...g.skills];
                        next[si] = v;
                        groupUp(i, { skills: next });
                      }}
                      placeholder="Skill"
                      className="text-[9px] font-medium"
                    />
                    {activeEntry === g.id && !isPreviewMode && (
                      <button
                        onClick={evt => {
                          evt.stopPropagation();
                          removeSkillFromGroup(i, si);
                        }}
                        className="opacity-0 group-hover/chip:opacity-100 text-current hover:opacity-100 transition-opacity leading-none"
                      >
                        ×
                      </button>
                    )}
                  </span>
                ))}
                {activeEntry === g.id && !isPreviewMode && (
                  <input
                    value={draftSkill[g.id] || ''}
                    onChange={e => setDraftSkill(d => ({ ...d, [g.id]: e.target.value }))}
                    onKeyDown={e => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkillToGroup(i);
                      }
                    }}
                    onBlur={() => addSkillToGroup(i)}
                    onClick={evt => evt.stopPropagation()}
                    placeholder="+ Add skill"
                    className="text-[9px] px-2 py-0.5 rounded-full border border-dashed border-gray-300 outline-none focus:border-brand-green w-[86px]"
                  />
                )}
              </div>
            </div>
          </Entry>
        ))}
      </div>
    </div>
  );
};
