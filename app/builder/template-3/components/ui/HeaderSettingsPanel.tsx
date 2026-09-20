'use client';
import React from 'react';
import { ResumeData } from '../../types';
import { Toggle } from './BuilderUI';

interface HeaderSettingsPanelProps {
  settings: ResumeData['headerSettings'];
  onChange: (key: keyof ResumeData['headerSettings'], value: boolean) => void;
  onClose: () => void;
}

const SETTINGS_ROWS: { key: keyof ResumeData['headerSettings']; label: string }[] = [
  { key: 'title',         label: 'Title' },
  { key: 'phone',         label: 'Phone' },
  { key: 'link',          label: 'Link' },
  { key: 'extraLink',     label: 'Extra Link' },
  { key: 'email',         label: 'Email' },
  { key: 'location',      label: 'Location' },
  { key: 'uppercaseName', label: 'Uppercase name' },
  { key: 'photo',         label: 'Photo' },
  { key: 'extraField',    label: 'Extra Field' },
  { key: 'dateOfBirth',   label: 'Date of Birth' },
  { key: 'nationality',   label: 'Nationality' },
];

export default function HeaderSettingsPanel({ settings, onChange, onClose }: HeaderSettingsPanelProps) {
  return (
    <div className="absolute top-12 left-1/2 -translate-x-1/2 z-50 bg-white rounded-2xl shadow-2xl border border-gray-100 w-72 py-4 px-5">
      {SETTINGS_ROWS.map((row, i) => (
        <div key={row.key}>
          <div className="flex items-center justify-between py-2.5">
            <span className="text-[14px] text-gray-700">{row.label}</span>
            <Toggle checked={settings[row.key]} onChange={(v) => onChange(row.key, v)} />
          </div>
          {i === SETTINGS_ROWS.length - 4 && <div className="border-t border-gray-100 my-1" />}
        </div>
      ))}
      <div className="border-t border-gray-100 mt-2 pt-3">
        <div className="flex items-center justify-between">
          <span className="text-[14px] text-gray-700">Photo Style</span>
          <div className="flex items-center gap-2">
            <span className="w-4 h-4 rounded-full bg-brand-green block" />
            <span className="w-4 h-4 rounded-full bg-gray-300 block" />
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gray-400">
              <circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
            </svg>
          </div>
        </div>
      </div>
      <button onClick={onClose} className="mt-3 w-full text-center text-[12px] text-gray-400 hover:text-gray-600 transition-colors">
        Close
      </button>
    </div>
  );
}
