
import React from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';
import { DraggableEntry as Entry } from '../canvas/DraggableEntry';
import { nanoid } from 'nanoid';

type SectionData = Parameters<SectionProps['onChange']>[0];
type BookEntry = NonNullable<SectionData['books']>[number];

/* ── Cover placeholder SVG ───────────────────────────────────────────────── */
const CoverPlaceholder = () => (
  <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-sm relative overflow-hidden">
    {/* Page lines */}
    <svg viewBox="0 0 48 64" className="w-full h-full absolute inset-0" fill="none">
      <rect width="48" height="64" fill="#F3F4F6"/>
      <rect x="8" y="12" width="32" height="2" rx="1" fill="#D1D5DB"/>
      <rect x="8" y="18" width="24" height="2" rx="1" fill="#D1D5DB"/>
      <rect x="8" y="24" width="28" height="2" rx="1" fill="#D1D5DB"/>
      <rect x="8" y="30" width="20" height="2" rx="1" fill="#D1D5DB"/>
      {/* Star/bookmark icon in center */}
      <circle cx="24" cy="48" r="7" fill="white"/>
      <path d="M24 44l1.2 3.6H29l-3 2.2 1.1 3.4-3.1-2.2-3.1 2.2 1.1-3.4-3-2.2h3.8z" fill="#9CA3AF"/>
    </svg>
    {/* Dark bookmark ribbon */}
    <div className="absolute top-0 right-2 w-4 h-7" style={{
      background: '#374151',
      clipPath: 'polygon(0 0, 100% 0, 100% 80%, 50% 100%, 0 80%)',
    }} />
  </div>
);

/* ── Section ─────────────────────────────────────────────────────────────── */
export const BooksSection = ({
  data, onChange, activeSection, activeEntry, setActiveEntry,
  labels, onLabelChange, onSectionClick, sectionOrder, onSectionsChange,
  isPreviewMode = false, isAtsMode = true,
  removeSection, moveEntryByIndex, deleteEntryByIndex, reorderEntryByIndex,
  datePickerId, openDatePicker, closeDatePicker,
}: SectionProps) => {
  const up = (patch: Partial<SectionData>) =>
    onChange({ ...data, ...patch });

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

  const entries = data.books || [];

  const entryUp = (i: number, p: Partial<BookEntry>) => {
    const arr = [...entries];
    arr[i] = { ...arr[i], ...p };
    up({ books: arr });
  };

  const addEntry = () => up({
    books: [
      ...entries,
      { id: nanoid(), title: '', author: '', coverUrl: undefined },
    ],
  });

  /* File upload handler — converts to base64 data URL */
  const handleCoverUpload = (i: number, file: File) => {
    const reader = new FileReader();
    reader.onload = e => {
      const result = e.target?.result;

      if (typeof result === 'string') {
        entryUp(i, { coverUrl: result });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className={secCls('books')} onClick={() => onSectionClick('books')}>
      <SecHead label={labels.books || 'Books'} onChange={v => setLabel('books', v)} />

      {activeSection === 'books' && (
        <Toolbar
          onAdd={addEntry}
          onSettings={() => {}}
          showCal={false}
          onMoveUp={() => moveSection('books', -1)}
          onMoveDown={() => moveSection('books', 1)}
          onDeleteSection={() => removeSection('books')}
          isFirst={sectionOrder.indexOf('books') === 0}
          isLast={sectionOrder.indexOf('books') === sectionOrder.length - 1}
        />
      )}

      <div className="grid grid-cols-3 gap-2">
        {entries.map((bk, i) => (
          <Entry
            key={bk.id}
            id={bk.id}
            index={i}
            active={activeEntry}
            onActivate={setActiveEntry}
            onMoveUp={() => moveEntryByIndex('books', i, -1)}
            onMoveDown={() => moveEntryByIndex('books', i, 1)}
            onDelete={() => deleteEntryByIndex('books', i)}
            canDelete={true}
            arrKey="books"
            onReorder={(f, t) => reorderEntryByIndex('books', f, t)}
            isPreviewMode={isPreviewMode}
            isFirst={i === 0}
            isLast={i === entries.length - 1}
            onAddEntry={addEntry}
          >
            {/* Book card: cover 50% left + text 50% right, taller */}
            <div className={`flex gap-0 rounded-[3px] border overflow-hidden h-[80px] ${activeEntry === bk.id && !isPreviewMode ? 'border-brand-green/60' : 'border-gray-200'}`}>
              {/* Cover image — 50% width */}
              <label className="w-1/2 shrink-0 cursor-pointer block relative" title="Click to upload cover image">
                <div className="w-full h-full">
                  {bk.coverUrl ? (
                    <img src={bk.coverUrl} alt="cover" className="w-full h-full object-cover" />
                  ) : (
                    <CoverPlaceholder />
                  )}
                </div>
                {!isPreviewMode && (
                  <input
                    type="file"
                    accept="image/*"
                    className="sr-only"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) handleCoverUpload(i, file);
                    }}
                  />
                )}
              </label>

              {/* Text block — 50% width */}
              <div className="w-1/2 flex flex-col justify-center gap-1 px-2 py-2 min-w-0">
                <Editable
                  value={bk.title}
                  onChange={v => entryUp(i, { title: v })}
                  placeholder="Title"
                  className="text-[10px] font-bold text-gray-800 leading-tight block"
                />
                <Editable
                  value={bk.author}
                  onChange={v => entryUp(i, { author: v })}
                  placeholder="Author(s)"
                  className="text-[9px] text-gray-500 leading-tight block"
                />
              </div>
            </div>
          </Entry>
        ))}
      </div>
    </div>
  );
};
