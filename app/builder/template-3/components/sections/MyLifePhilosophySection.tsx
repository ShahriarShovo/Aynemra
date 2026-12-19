
import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { nanoid } from 'nanoid';
import { ResumeData } from '../../types';

export const MyLifePhilosophySection = ({
  data, onChange, activeSection, activeEntry, setActiveEntry,
  labels, onLabelChange, onSectionClick, sectionOrder, onSectionsChange,
  isPreviewMode = false, isAtsMode = true,
  removeSection, moveEntryByIndex, deleteEntryByIndex, reorderEntryByIndex,
}: SectionProps) => {
  const up = (patch: Partial<ResumeData>) => {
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

  const entries = data.myLifePhilosophy || [];

  type PhilosophyItem = (typeof entries)[number];

  const entryUp = (
    i: number,
    patch: Partial<PhilosophyItem>
  ) => {
    const arr = [...entries];
    arr[i] = { ...arr[i], ...patch };
    up({ myLifePhilosophy: arr });
  };

  const addEntry = () => up({
    myLifePhilosophy: [
      ...entries,
      { id: nanoid(), quote: '', author: '' }
    ]
  });

  /* Auto-prefix author with "- " when saving */
  const handleAuthorChange = (i: number, raw: string) => {
    // strip leading "- " if user deleted it, then re-apply when non-empty
    const stripped = raw.replace(/^-\s*/, '').trim();
    const value = stripped ? `- ${stripped}` : '';
    entryUp(i, { author: value });
  };

  return (
    <div
      className={secCls('myLifePhilosophy')}
      onClick={() => onSectionClick('myLifePhilosophy')}
    >
      <SecHead
        label={labels.myLifePhilosophy || 'My Life Philosophy'}
        onChange={v => setLabel('myLifePhilosophy', v)}
      />

      {activeSection === 'myLifePhilosophy' && (
        <Toolbar
          onAdd={addEntry}
          onSettings={() => { }}
          showCal={false}
          onMoveUp={() => moveSection('myLifePhilosophy', -1)}
          onMoveDown={() => moveSection('myLifePhilosophy', 1)}
          onDeleteSection={() => removeSection('myLifePhilosophy')}
          isFirst={sectionOrder.indexOf('myLifePhilosophy') === 0}
          isLast={sectionOrder.indexOf('myLifePhilosophy') === sectionOrder.length - 1}
        />
      )}

      <div className="space-y-2">
        {entries.map((ph, i) => (
          <Entry
            key={ph.id}
            id={ph.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveEntryByIndex('myLifePhilosophy', i, -1)}
            onMoveDown={() => moveEntryByIndex('myLifePhilosophy', i, 1)}
            onDelete={() => deleteEntryByIndex('myLifePhilosophy', i)}
            canDelete={true}
            arrKey="myLifePhilosophy"
            onReorder={(f, t) => reorderEntryByIndex('myLifePhilosophy', f, t)}
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === entries.length - 1}
            onAddEntry={addEntry}
          >
            {/* Full-width philosophy entry: quote row + author row */}
            <div className="w-full px-1 py-[5px]">
              {/* Row 1: Quote — large italic text */}
              <div className="mb-1">
                <Editable
                  value={ph.quote}
                  onChange={v => entryUp(i, { quote: v })}
                  placeholder="Your favourite quote…"
                  multiline
                  className="text-[12px] italic text-gray-700 leading-snug block w-full"
                />
              </div>

              {/* Row 2: Author — smaller, auto-prefixed with "- " */}
              <div className="pl-2">
                <Editable
                  value={ph.author}
                  onChange={v => handleAuthorChange(i, v)}
                  placeholder="- Author"
                  className="text-[10px] text-gray-500 block w-full"
                />
              </div>
            </div>
          </Entry>
        ))}
      </div>
    </div>
  );
};
