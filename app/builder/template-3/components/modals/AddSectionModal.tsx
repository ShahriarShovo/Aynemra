'use client';
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  SectionPreview, CustomPreview, LanguagesPreview, StrengthsPreview, VolunteeringPreview,
  IndustryExpertisePreview, InterestsPreview, MyTimePreview, FindMeOnlinePreview,
  CertificationsPreview, AwardsPreview, ReferencesPreview, MyLifePhilosophyPreview,
  PublicationsPreview, BooksPreview, AdditionalExperiencePreview,
  AdditionalSkillsPreview, AdditionalPublicationsPreview, SignaturePreview,
} from '../previews';
import CustomSectionConfigModal from './CustomSectionConfigModal';
import { CustomSectionFields } from '../../types';

export interface SectionDef {
  id: string;
  type: string;
  label: string;
  premium: boolean;
  preview: React.ReactNode;
}

const SECTIONS: SectionDef[] = [
  { id: 'custom',               type: 'custom',               label: 'Custom Title',                 premium: true,  preview: <CustomPreview /> },
  { id: 'languages',            type: 'languages',            label: 'Languages',              premium: false, preview: <LanguagesPreview /> },
  { id: 'strengths',            type: 'strengths',            label: 'Strengths',              premium: false, preview: <StrengthsPreview /> },
  { id: 'volunteering',         type: 'volunteering',         label: 'Volunteering',           premium: false, preview: <VolunteeringPreview /> },
  { id: 'industryExpertise',    type: 'industryExpertise',    label: 'Industry Expertise',     premium: false, preview: <IndustryExpertisePreview /> },
  { id: 'interests',            type: 'interests',            label: 'Interests',              premium: false, preview: <InterestsPreview /> },
  { id: 'myTime',               type: 'myTime',               label: 'My time',                premium: false, preview: <MyTimePreview /> },
  { id: 'findMeOnline',         type: 'findMeOnline',         label: 'Find me online',         premium: false, preview: <FindMeOnlinePreview /> },
  { id: 'certifications',       type: 'certifications',       label: 'Certifications',         premium: true,  preview: <CertificationsPreview /> },
  { id: 'awards',               type: 'awards',               label: 'Awards',                 premium: true,  preview: <AwardsPreview /> },
  { id: 'references',           type: 'references',           label: 'References',             premium: true,  preview: <ReferencesPreview /> },
  { id: 'myLifePhilosophy',     type: 'myLifePhilosophy',     label: 'My Life Philosophy',     premium: true,  preview: <MyLifePhilosophyPreview /> },
  { id: 'publications',         type: 'publications',         label: 'Publications',           premium: true,  preview: <PublicationsPreview /> },
  { id: 'books',                type: 'books',                label: 'Books',                  premium: true,  preview: <BooksPreview /> },
  { id: 'additionalExperience', type: 'additionalExperience', label: 'Additional Experience',  premium: true,  preview: <AdditionalExperiencePreview /> },
  { id: 'additionalSkills',     type: 'additionalSkills',     label: 'Additional Skills',      premium: true,  preview: <AdditionalSkillsPreview /> },
  { id: 'additionalPublications', type: 'additionalPublications', label: 'Additional Publications', premium: true, preview: <AdditionalPublicationsPreview /> },
  { id: 'signature',            type: 'signature',            label: 'Signature',              premium: false, preview: <SignaturePreview /> },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (type: string, title: string) => void;
  usedSectionLabels?: string[];
  onAddCustom?: (fields: CustomSectionFields) => void;
  onShowPremiumUpsell?: (sectionId: string) => void;
}

const CrownIcon = () => (
  <svg className="w-full h-full drop-shadow-sm" fill="currentColor" viewBox="0 0 24 24">
    <path d="M2 19h20v2H2v-2zm1.6-9l2.7 6h11.4l2.7-6-4.5 2.5-3.9-6.3-3.9 6.3-4.5-2.5z" />
  </svg>
);

export default function AddSectionModal({ isOpen, onClose, onAdd, usedSectionLabels = [], onAddCustom, onShowPremiumUpsell }: Props) {
  const [showUsed, setShowUsed] = useState(false);
  const [customConfigOpen, setCustomConfigOpen] = useState(false);
  const userIsPremium = false; // Mock user context

  // Handle SSR (createPortal needs document)
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Escape key to close
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!mounted || typeof document === 'undefined') return null;
  if (!isOpen && !customConfigOpen) return null;

  const handleCardClick = (section: SectionDef) => {
    if (section.id === 'custom') {
      setCustomConfigOpen(true);
      return;
    }
    if (section.premium && !userIsPremium) {
      if (onShowPremiumUpsell) {
        onShowPremiumUpsell(section.id);
      } else {
        alert(`Upgrade to Premium to unlock the ${section.label} section.`);
      }
      return;
    }
    onAdd(section.type, section.label);
    onClose();
  };

  const handleCustomConfirm = (fields: CustomSectionFields) => {
    onAddCustom?.(fields);
    setCustomConfigOpen(false);
    onClose();
  };

  const unusedSections = SECTIONS.filter(s => !usedSectionLabels.some(l => l.toLowerCase() === s.label.toLowerCase()));
  const usedSections = SECTIONS.filter(s => usedSectionLabels.some(l => l.toLowerCase() === s.label.toLowerCase()));

  const toggleShowUsed = () => setShowUsed(!showUsed);

  const renderSectionCard = (section: SectionDef, isUsed: boolean) => (
    <button
      key={section.id}
      onClick={() => {
        if (!isUsed) handleCardClick(section);
      }}
      className={`group text-left focus:outline-none ${isUsed ? 'opacity-60 cursor-not-allowed' : 'hover:-translate-y-0.5'}`}
      aria-label={`Add ${section.label} section`}
      disabled={isUsed}
    >
      <div
        className={`relative bg-white rounded-md overflow-hidden transition-all duration-200 ${isUsed ? '' : 'group-hover:shadow-lg group-focus-visible:ring-2 ring-[#6B5EE1]'}`}
        style={{
          border: '1px solid #E5E7EB',
          width: 360,
          height: 180,
          position: 'relative',
        }}
      >
        {isUsed && (
          <div className="absolute top-2 left-2 z-20 bg-gray-800 text-white text-[10px] px-2 py-0.5 rounded font-medium shadow-sm">Used</div>
        )}
        
        <SectionPreview>{section.preview}</SectionPreview>
        
        {section.premium && (
          <div
            className="absolute bottom-1.5 right-1.5 pointer-events-none"
            style={{ width: 16, height: 16, color: '#f59e0b' }}
          >
            <CrownIcon />
          </div>
        )}
      </div>
      <div className="text-center mt-3 text-[14px] font-semibold text-gray-700 group-hover:text-gray-900">
        {section.label}
      </div>
    </button>
  );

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
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 z-10 w-9 h-9 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors text-xl font-light"
          aria-label="Close"
        >
          ✕
        </button>

        {/* Header */}
        <div className="pt-10 pb-6 px-10 text-center">
          <h2 className="text-[28px] font-semibold text-gray-800 tracking-tight">
            Add a new section
          </h2>
          <p className="text-[14px] text-gray-500 mt-2">
            Click on a section to add it to your resume
          </p>
        </div>

        {/* Grid Container */}
        <div
          className="px-6 pb-10"
          style={{
            overflowX: 'auto',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 360px)',
              gap: '36px 24px',
              justifyContent: 'center',
              minWidth: 1128, // 3*360 + 2*24
              margin: '0 auto',
            }}
          >
            {unusedSections.map(sec => renderSectionCard(sec, false))}
            {showUsed && usedSections.map(sec => renderSectionCard(sec, true))}
          </div>
        </div>

        {/* Footer link */}
        {usedSections.length > 0 && (
          <div className="pb-8 text-center">
            <button
              onClick={toggleShowUsed}
              className="text-[13px] font-medium text-[#6B5EE1] hover:underline"
            >
              Show used sections {showUsed ? '▴' : '▾'}
            </button>
          </div>
        )}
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
