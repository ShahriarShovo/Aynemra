
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { SectionProps } from './types';
import { ResumeData } from '../../types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { nanoid } from 'nanoid';

/* ── Settings popup ─────────────────────────────────────────────────────────── */
function ReferencesSettings({
  showContact,
  onChange,
  onClose,
}: {
  showContact: boolean;
  onChange: (v: boolean) => void;
  onClose: () => void;
}) {
  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center"
      style={{ background: 'rgba(15,15,25,0.45)' }}
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl p-6 w-[320px]"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[15px] font-semibold text-gray-800">
            References Settings
          </h3>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors text-lg font-light"
          >
            ✕
          </button>
        </div>

        <label className="flex items-center justify-between cursor-pointer select-none">
          <span className="text-[14px] text-gray-700">
            Show contact details (phone & email)
          </span>
          <button
            onClick={() => onChange(!showContact)}
            className={`relative inline-flex items-center w-11 h-6 rounded-full transition-colors duration-200 focus:outline-none ${showContact ? 'bg-brand-green' : 'bg-gray-300'
              }`}
          >
            <span
              className={`inline-block w-5 h-5 bg-white rounded-full shadow-sm transform transition-transform duration-200 ${showContact ? 'translate-x-5' : 'translate-x-0.5'
                }`}
            />
          </button>
        </label>

        <p className="text-[11px] text-gray-400 mt-3">
          When disabled, only the reference name and company are shown.
        </p>
      </div>
    </div>,
    document.body
  );
}

/* ── Section ────────────────────────────────────────────────────────────────── */
export const ReferencesSection = ({
  data, onChange, activeSection, activeEntry, setActiveEntry,
  labels, onLabelChange, onSectionClick, sectionOrder, onSectionsChange,
  isPreviewMode = false, isAtsMode = true,
  removeSection, moveEntryByIndex, deleteEntryByIndex, reorderEntryByIndex,
}: SectionProps) => {
  const [settingsOpen, setSettingsOpen] = useState(false);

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

  const entries = data.references || [];
  const showContact = data.referencesSettings?.showContact ?? true;

  type ReferenceItem = (typeof entries)[number];

  const entryUp = (i: number, patch: Partial<ReferenceItem>) => {
    const arr = [...entries];
    arr[i] = { ...arr[i], ...patch };
    up({ references: arr });
  };

  const addEntry = () => {
    up({
      references: [
        ...entries,
        {
          id: nanoid(),
          name: 'Reference Name',
          company: 'Company / Role',
          phone: '+1 000 000 0000',
          email: 'email@example.com',
        },
      ],
    });
  };

  const settingsNode = (
    <button
      type="button"
      onMouseDown={e => {
        e.preventDefault();
        e.stopPropagation();
        setSettingsOpen(true);
      }}
      title="Show / hide contact details"
      className="flex items-center gap-1 px-2.5 py-1.5 hover:bg-gray-50 text-gray-500 hover:text-gray-800 transition-colors text-[11px]"
    >
      <svg
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
      {showContact ? 'Showing' : 'Hidden'}
    </button>
  );

  return (
    <div
      className={secCls('references')}
      onClick={() => onSectionClick('references')}
    >
      <SecHead
        label={labels.references || 'References'}
        onChange={v => setLabel('references', v)}
      />

      {activeSection === 'references' && (
        <Toolbar
          onAdd={addEntry}
          onSettings={() => setSettingsOpen(true)}
          showCal={false}
          onMoveUp={() => moveSection('references', -1)}
          onMoveDown={() => moveSection('references', 1)}
          onDeleteSection={() => removeSection('references')}
          isFirst={sectionOrder.indexOf('references') === 0}
          isLast={sectionOrder.indexOf('references') === sectionOrder.length - 1}
        />
      )}

      <div className="space-y-2">
        {entries.map((ref, i) => (
          <Entry
            key={ref.id}
            id={ref.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveEntryByIndex('references', i, -1)}
            onMoveDown={() => moveEntryByIndex('references', i, 1)}
            onDelete={() => deleteEntryByIndex('references', i)}
            canDelete={true}
            arrKey="references"
            onReorder={(f, t) => reorderEntryByIndex('references', f, t)}
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === entries.length - 1}
            onAddEntry={addEntry}
          >
            {/* Full-width reference row */}
            <div className="flex items-start gap-4 px-1 py-[5px]">

              {/* Name + company (left block) */}
              <div className="flex-1 min-w-0">
                <Editable
                  value={ref.name}
                  onChange={v => entryUp(i, { name: v })}
                  placeholder="Reference Name"
                  className="text-[11px] font-bold text-gray-800 block"
                />

                <Editable
                  value={ref.company}
                  onChange={v => entryUp(i, { company: v })}
                  placeholder="Company / Role"
                  className="text-[10px] text-gray-500 block mt-0.5"
                />
              </div>

              {/* Contact (right block), only if enabled */}
              {showContact && (
                <div className="shrink-0 text-right">
                  <Editable
                    value={ref.phone}
                    onChange={v => entryUp(i, { phone: v })}
                    placeholder="+1 000 000 0000"
                    className="text-[10px] text-gray-600 block"
                  />

                  <Editable
                    value={ref.email}
                    onChange={v => entryUp(i, { email: v })}
                    placeholder="email@example.com"
                    className="text-[10px] text-brand-green block mt-0.5"
                  />
                </div>
              )}
            </div>
          </Entry>
        ))}
      </div>

      {settingsOpen && !isPreviewMode && (
        <ReferencesSettings
          showContact={showContact}
          onChange={v =>
            up({ referencesSettings: { showContact: v } })
          }
          onClose={() => setSettingsOpen(false)}
        />
      )}
    </div>
  );
};
