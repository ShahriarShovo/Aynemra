'use client';
import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { CustomSectionFields } from '../../types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (fields: CustomSectionFields) => void;
}

export default function CustomSectionConfigModal({ isOpen, onClose, onConfirm }: Props) {
  const [fields, setFields] = useState<CustomSectionFields>({
    title: true,
    description: false,
    date: false,
    icon: false,
  });

  if (!isOpen || typeof document === 'undefined') return null;

  const toggle = (key: keyof CustomSectionFields) => {
    if (key === 'title') return; // title is mandatory
    setFields((f) => ({ ...f, [key]: !f[key] }));
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center"
      style={{ background: 'rgba(15,15,25,0.55)' }}
      onClick={onClose}
    >
      <div
        className="relative bg-white shadow-2xl"
        style={{ width: 'min(820px, calc(100vw - 48px))', borderRadius: 8 }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Back arrow + close */}
        <button
          onClick={onClose}
          className="absolute left-6 top-6 w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100"
          aria-label="Back"
        >←</button>
        <button
          onClick={onClose}
          className="absolute right-6 top-6 w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100"
          aria-label="Close"
        >✕</button>

        <div className="pt-12 pb-8 px-10 text-center">
          <h2 className="text-[28px] font-semibold text-gray-800">Custom section</h2>
        </div>

        <div className="px-12 pb-10 grid grid-cols-[280px_1fr] gap-12">
          {/* Live preview */}
          <div
            className="bg-white rounded-md overflow-hidden"
            style={{ border: '1px solid #E5E7EB', padding: 18 }}
          >
            <div style={{ borderBottom: '2px solid #1f2937', paddingBottom: 6, marginBottom: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 800, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Section Title
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              {fields.icon && (
                <div style={{ fontSize: 14, color: '#E85C2C', flexShrink: 0, marginTop: 1 }}>◈</div>
              )}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  {fields.title && (
                    <div style={{ fontSize: 12, fontWeight: 700 }}>Title</div>
                  )}
                  {fields.date && (
                    <div style={{ fontSize: 10, color: '#6b7280' }}>Date</div>
                  )}
                </div>
                {fields.description && (
                  <div style={{ fontSize: 10, color: '#6b7280', marginTop: 4 }}>
                    Description
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Options */}
          <div>
            <div className="text-[15px] font-medium text-gray-800 mb-5">
              What should this section have?
            </div>
            <div className="flex flex-col gap-3">
              <FieldToggle label="Title" checked disabled />
              <FieldToggle
                label="Description"
                checked={fields.description}
                onChange={() => toggle('description')}
              />
              <FieldToggle
                label="Date"
                checked={fields.date}
                onChange={() => toggle('date')}
              />
              <FieldToggle
                label="Icon"
                checked={fields.icon}
                onChange={() => toggle('icon')}
              />
            </div>
          </div>
        </div>

        <div className="pb-10 flex justify-center">
          <button
            onClick={() => onConfirm(fields)}
            className="px-8 py-3 rounded-md text-white font-semibold text-[15px] shadow-md transition-colors"
            style={{ background: '#6B5EE1' }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#5a4dd0')}
            onMouseLeave={(e) => (e.currentTarget.style.background = '#6B5EE1')}
          >
            Add Section
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

function FieldToggle({
  label,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: () => void;
}) {
  return (
    <label
      className={`flex items-center gap-3 select-none ${
        disabled ? 'cursor-default opacity-90' : 'cursor-pointer'
      }`}
    >
      <span
        className={`flex items-center justify-center rounded transition-all`}
        style={{
          width: 20,
          height: 20,
          border: checked ? 'none' : '2px solid #d1d5db',
          background: checked ? '#10b981' : '#fff',
        }}
      >
        {checked && (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        )}
      </span>
      <span className="text-[14px] text-gray-700">{label}</span>
      <input
        type="checkbox"
        className="hidden"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
      />
    </label>
  );
}
