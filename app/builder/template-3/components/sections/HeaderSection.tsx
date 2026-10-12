import React, { useRef, useState } from 'react';
import { SectionProps } from './types';
import { Editable } from '../ui/BuilderUI';
import { Ic, SettingsIcon } from '../icons/Icons';
import HeaderSettingsPanel from '../ui/HeaderSettingsPanel';
import { ResumeData } from '../../types';

export const HeaderSection = ({
  data,
  onChange,
  activeSection,
  onSectionClick,
  isPreviewMode = false,
  isAtsMode = false,
}: SectionProps) => {
  const [showHdrSettings, setShowHdrSettings] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const up = (patch: Partial<ResumeData>) => onChange({ ...data, ...patch });
  const upH = (p: Partial<ResumeData['header']>) => up({ header: { ...data.header, ...p } });
  const upHS = (k: keyof ResumeData['headerSettings'], v: boolean) =>
    up({ headerSettings: { ...data.headerSettings, [k]: v } });

  const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      upH({ photoUrl: typeof reader.result === 'string' ? reader.result : null });
    };
    reader.readAsDataURL(file);
    if (event.target) event.target.value = '';
  };

  const secCls = (id: string) => `sec-wrapper transition-all duration-200 ${
    !isPreviewMode
      ? `rounded-lg border border-transparent ${
          activeSection === id ? 'active-section-style border-brand-green/30 bg-green-50/10' : 'hover:border-gray-200'
        } ${isAtsMode ? 'px-1' : ''}`
      : ''
  }`;

  const metadata = [
    { key: 'phone', value: data.header.phone, visible: !!data.headerSettings.phone },
    { key: 'email', value: data.header.email, visible: !!data.headerSettings.email },
    { key: 'linkedin', value: data.header.linkedin, visible: !!data.headerSettings.link },
    { key: 'extraLink', value: data.header.extraLink, visible: !!data.headerSettings.extraLink },
    { key: 'location', value: data.header.location, visible: !!data.headerSettings.location },
    { key: 'extraField', value: data.header.extraField, visible: !!data.headerSettings.extraField },
    { key: 'dateOfBirth', value: data.header.dateOfBirth, visible: !!data.headerSettings.dateOfBirth },
    { key: 'nationality', value: data.header.nationality, visible: !!data.headerSettings.nationality },
  ].filter(item => item.visible && item.value.trim().length > 0);

  return (
    <div
      className={`relative pb-4 mb-3 border-b-2 border-gray-300 ${secCls('header')}`}
      onClick={() => onSectionClick('header')}
    >
      {activeSection === 'header' && !isPreviewMode && (
        <div
          className="absolute -top-9 left-1/2 z-20 flex -translate-x-1/2 gap-2"
          onClick={e => e.stopPropagation()}
        >
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handlePhotoUpload}
          />
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="w-8 h-8 bg-white border border-gray-200 rounded-full shadow flex items-center justify-center text-gray-500 hover:text-gray-700"
            title="Upload Photo"
          >
            <Ic.Camera />
          </button>
          <button
            type="button"
            onMouseDown={e => {
              e.preventDefault();
              setShowHdrSettings(v => !v);
            }}
            className="w-8 h-8 bg-white border border-gray-200 rounded-full shadow flex items-center justify-center text-brand-green hover:text-green-700"
            title="Header Settings"
          >
            <SettingsIcon />
          </button>
          {showHdrSettings && (
            <HeaderSettingsPanel
              settings={data.headerSettings}
              onChange={upHS}
              onClose={() => setShowHdrSettings(false)}
            />
          )}
        </div>
      )}
      <div className="pt-2">
        <div className="flex items-center justify-center gap-4">
          {data.headerSettings.photo && (
            <div className="relative flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-gray-100 shadow-sm">
              {data.header.photoUrl ? (
                <img
                  src={data.header.photoUrl}
                  alt="Profile"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-brand-green/20 to-brand-purple/10 text-[18px] font-bold text-brand-charcoal uppercase">
                  {data.header.name ? data.header.name.trim().slice(0, 2) : 'NA'}
                </div>
              )}
            </div>
          )}
          <div className="text-center">
            <Editable
              value={data.header.name}
              onChange={v => upH({ name: v })}
              placeholder="YOUR NAME"
              className={`block text-[22px] font-bold text-gray-800 ${
                data.headerSettings.uppercaseName ? 'uppercase tracking-widest' : ''
              }`}
            />
            {data.headerSettings.title && (
              <Editable
                value={data.header.role}
                onChange={v => upH({ role: v })}
                placeholder="The role you are applying for?"
                className="block text-[12px] font-medium text-brand-green mt-0.5"
              />
            )}
          </div>
        </div>
        {metadata.length > 0 && (
          <div className="mt-2 flex justify-center items-center gap-2 flex-wrap text-center">
            {metadata.map((item, index) => (
              <React.Fragment key={item.key}>
                {index > 0 && <span className="text-gray-400 text-[11px]">·</span>}
                <Editable
                  value={item.value}
                  onChange={v => {
                    const patch = { [item.key]: v } as Partial<ResumeData['header']>;
                    upH(patch);
                  }}
                  className="text-[11px] text-gray-600"
                />
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
