'use client';
import React from 'react';
import { Toggle } from './Primitives';
import { T1ResumeData } from '../types';

interface Props {
  settings: T1ResumeData['headerSettings'];
  onChange: (key: keyof T1ResumeData['headerSettings'], value: boolean) => void;
  onClose: () => void;
}

const SETTINGS_ROWS: { key: keyof T1ResumeData['headerSettings']; label: string }[] = [
  { key: 'photo', label: 'Photo' },
  { key: 'name', label: 'Name' },
  { key: 'role', label: 'Role' },
];

export default function T1HeaderSettingsPanel({ settings, onChange, onClose }: Props) {
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute top-10 left-0 z-50 bg-white rounded-2xl shadow-[0_4px_24px_rgba(0,0,0,0.15)] border border-gray-100 w-56 py-3 px-4">
        {SETTINGS_ROWS.map((row) => (
          <div key={row.key} className="flex items-center justify-between py-2.5">
            <span className="text-[14px] text-gray-700">{row.label}</span>
            <Toggle checked={settings[row.key]} onChange={(v) => onChange(row.key, v)} />
          </div>
        ))}
        <div className="border-t border-gray-100 mt-2 pt-3">
          <button onClick={onClose} className="w-full text-center text-[12px] text-gray-400 hover:text-gray-600 transition-colors">
            Close
          </button>
        </div>
      </div>
    </>
  );
}
