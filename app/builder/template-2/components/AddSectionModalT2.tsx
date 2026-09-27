'use client';
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  SectionPreview, CustomPreview, StrengthsPreview, VolunteeringPreview,
  IndustryExpertisePreview, MyTimePreview, FindMeOnlinePreview,
  AwardsPreview, ReferencesPreview, PublicationsPreview, BooksPreview,
  AdditionalExperiencePreview, AdditionalSkillsPreview, SignaturePreview,
  CertificationsPreview
} from '../../template-3/components/previews';
import CustomSectionConfigModal from '../../template-3/components/modals/CustomSectionConfigModal';
import { CustomSectionFields } from '../../template-3/types';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (type: string, title: string) => void;
  usedSectionLabels?: string[];
  accentColor?: string;
  onAddCustom?: (fields: CustomSectionFields) => void;
}

export interface SectionDef {
  id: string;
  type: string;
  label: string;
  preview: React.ReactNode;
}

const SECTIONS: SectionDef[] = [
  { id: 'custom', type: 'custom', label: 'Custom Title', preview: <CustomPreview /> },
  { id: 'strengths', type: 'strengths', label: 'Strengths', preview: <StrengthsPreview /> },
  { id: 'volunteering', type: 'volunteering', label: 'Volunteering', preview: <VolunteeringPreview /> },
  { id: 'additionalExperience', type: 'additionalExperience', label: 'Additional Experience', preview: <AdditionalExperiencePreview /> },
  { id: 'industryExpertise', type: 'industryExpertise', label: 'Industry Expertise', preview: <IndustryExpertisePreview /> },
  { id: 'myTime', type: 'myTime', label: 'My time', preview: <MyTimePreview /> },
  { id: 'awards', type: 'awards', label: 'Awards', preview: <AwardsPreview /> },
  { id: 'findMeOnline', type: 'findMeOnline', label: 'Find me online', preview: <FindMeOnlinePreview /> },
  { id: 'certifications', type: 'certifications', label: 'Certifications', preview: <CertificationsPreview /> },
  { id: 'references', type: 'references', label: 'References', preview: <ReferencesPreview /> },
  { id: 'publications', type: 'publications', label: 'Publications', preview: <PublicationsPreview /> },
  { id: 'books', type: 'books', label: 'Books', preview: <BooksPreview /> },
  { id: 'additionalSkills', type: 'additionalSkills', label: 'Additional Skills', preview: <AdditionalSkillsPreview /> },
  { id: 'signature', type: 'signature', label: 'Signature', preview: <SignaturePreview /> },
];

export default function AddSectionModalT2({ isOpen, onClose, onAdd, usedSectionLabels = [], accentColor = '#000000', onAddCustom }: Props) {
  const [showUsed, setShowUsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [customConfigOpen, setCustomConfigOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
    if (isOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = 'auto';
    return () => { document.body.style.overflow = 'auto'; };
  }, [isOpen]);

  if (!mounted) return null;
  if (!isOpen && !customConfigOpen) return null;

  const handleCardClick = (section: SectionDef, isUsed: boolean) => {
    if (isUsed) return;
    if (section.id === 'custom') {
      setCustomConfigOpen(true);
      return;
    }
    onAdd(section.type, section.label);
  };

  const handleCustomConfirm = (fields: CustomSectionFields) => {
    onAddCustom?.(fields);
    setCustomConfigOpen(false);
  };

  return (
    <>
    {isOpen && createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto"
      style={{ background: 'rgba(15, 15, 25, 0.55)' }}
      onClick={onClose}
    >
      <div
        className="relative bg-white shadow-2xl"
        style={{
          width: 'min(1240px, calc(100vw - 48px))',
          margin: '40px auto',
          borderRadius: '8px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute right-5 top-5 z-10 w-9 h-9 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors text-xl font-light"
          aria-label="Close"
        >
          ✕
        </button>

        <div className="pt-10 pb-6 px-10 text-center">
          <h2 className="text-[28px] font-semibold text-gray-800 tracking-tight">
            Add a new section
          </h2>
          <p className="text-[14px] text-gray-500 mt-2">
            Click on a section to add it to your resume
          </p>
        </div>

        <div className="px-6 pb-10" style={{ overflowX: 'auto' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 360px)',
              gap: '36px 24px',
              justifyContent: 'center',
              minWidth: 1128,
              margin: '0 auto',
            }}
          >
            {SECTIONS.map((section) => {
              const isUsed = usedSectionLabels.some(l => l.toLowerCase() === section.label.toLowerCase());
              if (isUsed && !showUsed) return null;
              
              return (
                <button
                  key={section.id}
                  onClick={() => handleCardClick(section, isUsed)}
                  className={`group text-left focus:outline-none ${isUsed ? 'opacity-60 cursor-not-allowed' : 'hover:-translate-y-0.5'}`}
                  aria-label={`Add ${section.label} section`}
                  disabled={isUsed}
                >
                  <div
                    className={`relative bg-white rounded-md overflow-hidden transition-all duration-200 ${isUsed ? '' : 'group-hover:shadow-lg group-focus-visible:ring-2'}`}
                    style={{
                      border: '1px solid #E5E7EB',
                      width: 360,
                      height: 180,
                      position: 'relative',
                      '--tw-ring-color': accentColor,
                      '--preview-accent': accentColor,
                    } as React.CSSProperties}
                  >
                    {isUsed && (
                      <div className="absolute top-2 left-2 z-20 bg-gray-800 text-white text-[10px] px-2 py-0.5 rounded font-medium shadow-sm">Used</div>
                    )}
                    
                    <SectionPreview>{section.preview}</SectionPreview>
                  </div>
                  <div className="text-center mt-3 text-[14px] font-semibold text-gray-700 group-hover:text-gray-900" style={{ color: isUsed ? undefined : accentColor }}>
                    {section.label}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="pb-8 text-center">
          <button
            onClick={() => setShowUsed(!showUsed)}
            className="text-[13px] font-medium hover:underline"
            style={{ color: accentColor }}
          >
            Show used sections {showUsed ? '▴' : '▾'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )}
    <CustomSectionConfigModal
      isOpen={customConfigOpen}
      onClose={() => setCustomConfigOpen(false)}
      onConfirm={handleCustomConfirm}
    />
    </>
  );
}
