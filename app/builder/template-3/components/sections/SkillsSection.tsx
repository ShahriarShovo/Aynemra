
import React, { useState, useRef } from 'react';
import { SectionProps } from './types';
import { ResumeData } from '../../types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Ic, SettingsIcon } from '../icons/Icons';
import { nanoid } from 'nanoid';

export const SkillsSection = ({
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

  const [skillsRearrangeMode, setSkillsRearrangeMode] = useState(false);

  const dragSkillRef = useRef<{
    type: 'group' | 'skill';
    groupId?: string;
    index: number;
  } | null>(null);

  const [sectionSettingsOpen, setSectionSettingsOpen] = useState(false);

  const skillGroups = data.skillGroups ?? [];
  const skillsAreGrouped = skillGroups.length > 0;

  type SkillGroup = (typeof skillGroups)[number];

  const syncSkillGroups = (groups: SkillGroup[]) => {
    up({
      skillGroups: groups,
      skills: groups.flatMap(g => g.skills)
    });
  };

  const addSkillEntry = (targetGroupId?: string) => {
    if (skillsAreGrouped) {
      const groups = [...skillGroups];
      let idx = groups.length - 1;

      if (targetGroupId) {
        idx = groups.findIndex(g => g.id === targetGroupId);
      } else if (activeEntry) {
        let activeGroupId: string | null = null;

        if (activeEntry.startsWith('grp-')) {
          activeGroupId = activeEntry.replace('grp-', '');
        } else if (activeEntry.startsWith('sk-grp-')) {
          activeGroupId = activeEntry.split('-')[2];
        }

        if (activeGroupId) {
          const foundIdx = groups.findIndex(g => g.id === activeGroupId);
          if (foundIdx >= 0) idx = foundIdx;
        }
      }

      if (idx >= 0 && idx < groups.length) {
        groups[idx] = {
          ...groups[idx],
          skills: [...groups[idx].skills, 'New Skill']
        };

        syncSkillGroups(groups);
      }

      return;
    }

    up({ skills: [...data.skills, 'New Skill'] });
  };

  const addSkillGroup = () => {
    if (!skillsAreGrouped) {
      const current = data.skills.length > 0
        ? data.skills
        : ['New Skill'];

      syncSkillGroups([
        {
          id: nanoid(),
          label: 'Group Title',
          skills: current
        }
      ]);

      return;
    }

    syncSkillGroups([
      ...skillGroups,
      {
        id: nanoid(),
        label: 'Group Title',
        skills: ['New Skill']
      }
    ]);
  };

  const updateSkillGroup = (
    groupId: string,
    patch: Partial<SkillGroup>
  ) => {
    syncSkillGroups(
      skillGroups.map(g =>
        g.id === groupId ? { ...g, ...patch } : g
      )
    );
  };

  const updateGroupedSkill = (
    groupId: string,
    skillIndex: number,
    value: string
  ) => {
    syncSkillGroups(
      skillGroups.map(g => {
        if (g.id !== groupId) return g;

        const skills = [...g.skills];
        skills[skillIndex] = value;

        return { ...g, skills };
      })
    );
  };

  const deleteGroupedSkill = (
    groupId: string,
    skillIndex: number
  ) => {
    syncSkillGroups(
      skillGroups.flatMap(g => {
        if (g.id !== groupId) return [g];

        const skills = g.skills.filter((_, i) => i !== skillIndex);

        if (skills.length === 0) return [];

        return [{ ...g, skills }];
      })
    );
  };

  const reorderSkillGroups = (
    fromIndex: number,
    toIndex: number
  ) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;

    const next = [...skillGroups];
    const [item] = next.splice(fromIndex, 1);

    if (!item) return;

    next.splice(toIndex, 0, item);
    syncSkillGroups(next);
  };

  const reorderFlatSkill = (
    fromIndex: number,
    toIndex: number
  ) => {
    if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;

    const next = [...data.skills];
    const [item] = next.splice(fromIndex, 1);

    if (item === undefined) return;

    next.splice(toIndex, 0, item);
    up({ skills: next });
  };

  const reorderSkillInGroup = (
    groupId: string,
    fromIndex: number,
    toIndex: number
  ) => {
    if (fromIndex === toIndex) return;

    syncSkillGroups(
      skillGroups.map(g => {
        if (g.id !== groupId) return g;

        const skills = [...g.skills];
        const [item] = skills.splice(fromIndex, 1);

        if (item === undefined) return g;

        skills.splice(toIndex, 0, item);

        return { ...g, skills };
      })
    );
  };

  const handleDragStart = (
    e: React.DragEvent,
    type: 'group' | 'skill',
    index: number,
    groupId?: string
  ) => {
    dragSkillRef.current = { type, index, groupId };

    e.dataTransfer.effectAllowed = 'move';

    setTimeout(() => {
      (e.target as HTMLElement).style.opacity = '0.5';
    }, 0);
  };

  const handleDragEnd = (e: React.DragEvent) => {
    (e.target as HTMLElement).style.opacity = '1';
    dragSkillRef.current = null;
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (
    e: React.DragEvent,
    dropType: 'group' | 'skill',
    dropIndex: number,
    dropGroupId?: string
  ) => {
    e.preventDefault();

    const dragItem = dragSkillRef.current;
    if (!dragItem) return;

    if (dragItem.type === 'group' && dropType === 'group') {
      reorderSkillGroups(dragItem.index, dropIndex);
    } else if (dragItem.type === 'skill' && dropType === 'skill') {
      if (
        dragItem.groupId &&
        dropGroupId &&
        dragItem.groupId === dropGroupId
      ) {
        reorderSkillInGroup(
          dragItem.groupId,
          dragItem.index,
          dropIndex
        );
      } else if (!dragItem.groupId && !dropGroupId) {
        reorderFlatSkill(dragItem.index, dropIndex);
      }
    }

    dragSkillRef.current = null;
  };

  const handleDeleteSkillItem = () => {
    if (!activeEntry) return;

    if (activeEntry.startsWith('sk-flat-')) {
      const idx = parseInt(
        activeEntry.replace('sk-flat-', ''),
        10
      );

      if (!isNaN(idx)) {
        up({
          skills: data.skills.filter((_, i) => i !== idx)
        });
      }
    } else if (activeEntry.startsWith('grp-')) {
      const groupId = activeEntry.replace('grp-', '');

      syncSkillGroups(
        skillGroups.filter(g => g.id !== groupId)
      );
    } else if (activeEntry.startsWith('sk-grp-')) {
      const parts = activeEntry
        .replace('sk-grp-', '')
        .split('-');

      const groupId = parts[0];
      const idx = parseInt(parts[1], 10);

      if (groupId && !isNaN(idx)) {
        deleteGroupedSkill(groupId, idx);
      }
    }
  };

  return (
    <div
      className={secCls('skills')}
      onClick={() => clickSection('skills')}
    >
      <SecHead
        label={labels.skills}
        onChange={v => setLabel('skills', v)}
      />

      {activeSection === 'skills' && !isPreviewMode && (
        <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-40 pointer-events-auto">
          <div className="inline-flex items-center gap-2 bg-white rounded-full border border-gray-200 shadow px-3 py-1">

            <button
              onClick={e => {
                e.stopPropagation();
                addSkillEntry();
              }}
              className="text-[13px] font-semibold text-brand-green hover:bg-brand-green/10 transition-colors rounded-full px-2"
              title="Add Skill"
            >
              + Skill
            </button>

            <button
              onClick={e => {
                e.stopPropagation();
                addSkillGroup();
              }}
              className="text-[13px] font-semibold text-brand-green hover:bg-brand-green/10 transition-colors rounded-full px-2 flex items-center gap-1"
              title="Add Group"
            >
              <Ic.Folder /> Group
            </button>

            <div className="h-6 w-px bg-gray-200" />

            <button
              onClick={e => {
                e.stopPropagation();
                moveSection('skills', -1);
              }}
              title="Move section up"
              className="px-2"
            >
              ↑
            </button>

            <button
              onClick={e => {
                e.stopPropagation();
                moveSection('skills', 1);
              }}
              title="Move section down"
              className="px-2"
            >
              ↓
            </button>

            <div className="h-6 w-px bg-gray-200" />

            <button
              onClick={e => {
                e.stopPropagation();
                setSkillsRearrangeMode(!skillsRearrangeMode);
              }}
              className={`px-2 transition-colors rounded ${
                skillsRearrangeMode
                  ? 'bg-brand-green/20 text-brand-green font-semibold'
                  : ''
              }`}
              title="Toggle Rearrange Mode"
            >
              <Ic.Drag />
            </button>

            {activeEntry &&
              (activeEntry.startsWith('sk-') ||
                activeEntry.startsWith('grp-')) && (
                <button
                  onClick={e => {
                    e.stopPropagation();
                    handleDeleteSkillItem();
                  }}
                  className="text-[13px] text-red-500 hover:bg-red-50 transition-colors rounded px-2"
                  title="Delete selected item"
                >
                  <Ic.Trash />
                </button>
              )}

            <div className="h-6 w-px bg-gray-200" />

            <button
              onClick={e => {
                e.stopPropagation();
                setSectionSettingsOpen(!sectionSettingsOpen);
              }}
              title="Settings"
              className="px-2"
            >
              <SettingsIcon />
            </button>
          </div>

          {sectionSettingsOpen && (
            <div className="mt-2 w-64 bg-white rounded-lg border border-gray-100 shadow-lg p-3 text-sm">
              <div className="flex items-center justify-between">
                <div className="text-gray-700 font-semibold">
                  Section settings
                </div>

                <button
                  onClick={e => {
                    e.stopPropagation();
                    setSectionSettingsOpen(false);
                  }}
                  className="text-gray-400"
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {skillsAreGrouped ? (
        <div className="space-y-3">
          {skillGroups.map((g, gIdx) => (
            <div
              key={g.id}
              className={`rounded border-l-2 pl-2 py-1 ${
                activeEntry === `grp-${g.id}`
                  ? 'border-brand-green bg-brand-green/5'
                  : 'border-transparent hover:border-gray-200'
              }`}
              onClick={e => {
                e.stopPropagation();
                setActiveEntry(`grp-${g.id}`);
              }}
              draggable={skillsRearrangeMode}
              onDragStart={e =>
                handleDragStart(e, 'group', gIdx)
              }
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              onDrop={e => handleDrop(e, 'group', gIdx)}
            >
              <div className="flex items-center justify-between mb-1">
                <div
                  className={`flex items-center gap-1 ${
                    skillsRearrangeMode ? 'cursor-move' : ''
                  }`}
                >
                  {skillsRearrangeMode && (
                    <div className="text-gray-400">
                      <Ic.Drag />
                    </div>
                  )}

                  <Editable
                    value={g.label}
                    onChange={v =>
                      updateSkillGroup(g.id, { label: v })
                    }
                    className="text-[12px] font-bold text-gray-700 uppercase"
                    placeholder="Group Name"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5 ml-2">
                {g.skills.map((s, i) => (
                  <div
                    key={`${g.id}-${i}`}
                    className={`inline-flex items-center gap-1 rounded px-2.5 py-0.5 text-[12px] text-gray-700 ${
                      activeEntry === `sk-grp-${g.id}-${i}`
                        ? 'bg-brand-green/20'
                        : 'bg-gray-100'
                    } ${
                      skillsRearrangeMode
                        ? 'cursor-move'
                        : 'cursor-text'
                    }`}
                    onClick={e => {
                      e.stopPropagation();
                      setActiveEntry(`sk-grp-${g.id}-${i}`);
                    }}
                    draggable={skillsRearrangeMode}
                    onDragStart={e =>
                      handleDragStart(e, 'skill', i, g.id)
                    }
                    onDragEnd={handleDragEnd}
                    onDragOver={handleDragOver}
                    onDrop={e =>
                      handleDrop(e, 'skill', i, g.id)
                    }
                  >
                    <Editable
                      value={s}
                      onChange={v =>
                        updateGroupedSkill(g.id, i, v)
                      }
                      className="leading-tight"
                      placeholder="Skill"
                    />
                  </div>
                ))}

                {activeSection === 'skills' &&
                  !skillsRearrangeMode && (
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        addSkillEntry(g.id);
                      }}
                      className="inline-flex items-center rounded px-2 py-0.5 text-[11px] text-gray-400 hover:bg-gray-100 transition-colors"
                      title="Add skill to group"
                    >
                      +
                    </button>
                  )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {data.skills.map((s, i) => (
            <div
              key={i}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 text-[12px] text-gray-700 ${
                activeEntry === `sk-flat-${i}`
                  ? 'bg-brand-green/20 ring-1 ring-brand-green/30'
                  : 'bg-gray-100'
              } ${
                skillsRearrangeMode
                  ? 'cursor-move hover:bg-gray-200 hover:-translate-y-0.5 transition-transform'
                  : 'cursor-text'
              }`}
              onClick={e => {
                e.stopPropagation();
                setActiveEntry(`sk-flat-${i}`);
              }}
              draggable={skillsRearrangeMode}
              onDragStart={e =>
                handleDragStart(e, 'skill', i)
              }
              onDragEnd={handleDragEnd}
              onDragOver={handleDragOver}
              onDrop={e => handleDrop(e, 'skill', i)}
            >
              <Editable
                value={s}
                onChange={v => {
                  const next = [...data.skills];
                  next[i] = v;
                  up({ skills: next });
                }}
                className="leading-tight"
                placeholder="Skill"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
