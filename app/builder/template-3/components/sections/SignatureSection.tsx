
import React from 'react';
import { SectionProps } from './types';
import { ResumeData } from '../../types';
import { Editable } from '../ui/BuilderUI';
import { SecHead } from '../canvas/SecHead';
import { Toolbar } from '../canvas/Toolbar';

/**
 * Signature
 * ----------------------------------------------------------------------
 * Turns the previously-hardcoded `designSettings.signatureUrl` footer in
 * ResumeCanvas.tsx into a real, position-able, removable section. It is
 * modelled as a single-entry section (data.signature is kept as a
 * 1-item array so it matches every other section's array-of-entries
 * shape, in case drag/reorder-between-entries is ever wanted — this
 * component only ever reads/writes index 0).
 *
 * Uploading an image stores it as a base64 data URL, same pattern as
 * BooksSection's cover upload.
 */
export const SignatureSection = ({
  data, onChange, activeSection,
  labels, onLabelChange, onSectionClick, sectionOrder, onSectionsChange,
  isPreviewMode = false,
  removeSection,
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

  const existing = data.signature?.[0];

  const sig = existing || {
    id: 'sig-1',
    imageUrl: null,
    fullName: data.header?.name || 'Your Name',
    showDate: true,
    dateText: new Date().toLocaleDateString(),
  };

  type SignatureItem = typeof sig;

  const sigUp = (patch: Partial<SignatureItem>) => {
    up({ signature: [{ ...sig, ...patch }] });
  };

  const handleUpload = (file: File) => {
    const reader = new FileReader();

    reader.onload = e => {
      const result = e.target?.result;

      if (typeof result === 'string') {
        sigUp({ imageUrl: result });
      }
    };

    reader.readAsDataURL(file);
  };

  return (
    <div
      className={secCls('signature')}
      onClick={() => onSectionClick('signature')}
    >
      <SecHead
        label={labels.signature || 'Signature'}
        onChange={v => setLabel('signature', v)}
      />

      {activeSection === 'signature' && (
        <Toolbar
          onAdd={() => { }}
          onSettings={() => { }}
          showCal={false}
          onMoveUp={() => moveSection('signature', -1)}
          onMoveDown={() => moveSection('signature', 1)}
          onDeleteSection={() => removeSection('signature')}
          isFirst={sectionOrder.indexOf('signature') === 0}
          isLast={sectionOrder.indexOf('signature') === sectionOrder.length - 1}
        />
      )}

      <div className="flex justify-end">
        <div className="flex flex-col items-center">
          <label
            className={isPreviewMode ? 'block' : 'block cursor-pointer'}
            title="Click to upload a signature image"
          >
            <div className="h-16 min-w-[160px] flex items-end justify-center">
              {sig.imageUrl ? (
                <img
                  src={sig.imageUrl}
                  alt="Signature"
                  className="h-16 object-contain mix-blend-multiply"
                />
              ) : !isPreviewMode ? (
                <span className="text-[10px] text-gray-300 italic border border-dashed border-gray-300 rounded px-3 py-4 w-full text-center">
                  Upload signature
                </span>
              ) : null}
            </div>

            {!isPreviewMode && (
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={e => {
                  const file = e.target.files?.[0];

                  if (file) {
                    handleUpload(file);
                    e.target.value = '';
                  }
                }}
              />
            )}
          </label>

          <div className="w-48 h-px bg-gray-300 mt-1 mb-2" />

          <Editable
            value={sig.fullName}
            onChange={v => sigUp({ fullName: v })}
            placeholder="Your Name"
            className="text-[12px] text-gray-700 font-medium text-center block"
          />

          {sig.showDate && (
            <Editable
              value={sig.dateText}
              onChange={v => sigUp({ dateText: v })}
              placeholder="Date"
              className="text-[10px] text-gray-400 text-center block mt-0.5"
            />
          )}
        </div>
      </div>
    </div>
  );
};
