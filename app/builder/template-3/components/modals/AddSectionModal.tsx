
'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';

import {
  SectionPreview,
  CustomPreview,
  LanguagesPreview,
  StrengthsPreview,
  VolunteeringPreview,
  IndustryExpertisePreview,
  InterestsPreview,
  MyTimePreview,
  FindMeOnlinePreview,
  AwardsPreview,
  ReferencesPreview,
  MyLifePhilosophyPreview,
  PublicationsPreview,
  BooksPreview,
  AdditionalExperiencePreview,
  AdditionalSkillsPreview,
  SignaturePreview,
  CertificationsPreview,
  AdditionalPublicationsPreview,
  ProjectsPreview,
} from '../previews';

import { CustomSectionFields } from '../../types';

export interface SectionDef {
  id: string;
  type: string;
  label: string;
  premium: boolean;
  preview: React.ReactNode;
}

const SECTIONS: SectionDef[] = [
  { id: 'custom', type: 'custom', label: 'Custom Title', premium: false, preview: <CustomPreview /> },
  { id: 'projects', type: 'projects', label: 'Projects', premium: false, preview: <ProjectsPreview /> },
  { id: 'certifications', type: 'certifications', label: 'Certifications', premium: false, preview: <CertificationsPreview /> },
  { id: 'languages', type: 'languages', label: 'Languages', premium: false, preview: <LanguagesPreview /> },
  { id: 'strengths', type: 'strengths', label: 'Strengths', premium: false, preview: <StrengthsPreview /> },
  { id: 'volunteering', type: 'volunteering', label: 'Volunteering', premium: false, preview: <VolunteeringPreview /> },
  { id: 'industryExpertise', type: 'industryExpertise', label: 'Industry Expertise', premium: false, preview: <IndustryExpertisePreview /> },
  { id: 'interests', type: 'interests', label: 'Interests', premium: false, preview: <InterestsPreview /> },
  { id: 'myTime', type: 'myTime', label: 'My time', premium: false, preview: <MyTimePreview /> },
  { id: 'findMeOnline', type: 'findMeOnline', label: 'Find me online', premium: false, preview: <FindMeOnlinePreview /> },
  { id: 'awards', type: 'awards', label: 'Awards', premium: false, preview: <AwardsPreview /> },
  { id: 'references', type: 'references', label: 'References', premium: false, preview: <ReferencesPreview /> },
  { id: 'myLifePhilosophy', type: 'myLifePhilosophy', label: 'My Life Philosophy', premium: false, preview: <MyLifePhilosophyPreview /> },
  { id: 'publications', type: 'publications', label: 'Publications', premium: false, preview: <PublicationsPreview /> },
  { id: 'books', type: 'books', label: 'Books', premium: false, preview: <BooksPreview /> },
  { id: 'additionalExperience', type: 'additionalExperience', label: 'Additional Experience', premium: false, preview: <AdditionalExperiencePreview /> },
  { id: 'additionalSkills', type: 'additionalSkills', label: 'Additional Skills', premium: false, preview: <AdditionalSkillsPreview /> },
  { id: 'additionalPublications', type: 'additionalPublications', label: 'Additional Publications', premium: false, preview: <AdditionalPublicationsPreview /> },
  { id: 'signature', type: 'signature', label: 'Signature', premium: false, preview: <SignaturePreview /> },
];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (type: string, title: string) => void;
  usedSectionLabels?: string[];
  onAddCustom?: (fields: CustomSectionFields, title: string) => void;
  onShowPremiumUpsell?: (sectionId: string) => void;
}

export default function AddSectionModal({
  isOpen,
  onClose,
  onAdd,
  usedSectionLabels = [],
  onAddCustom,
  onShowPremiumUpsell: _onShowPremiumUpsell,
}: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showUsed, setShowUsed] = useState(false);
  const [isCustomConfigMode, setIsCustomConfigMode] = useState(false);

  const [customFields, setCustomFields] = useState<CustomSectionFields>({
    title: true,
    description: true,
    date: true,
    icon: false,
  });

  const [customTitleInput, setCustomTitleInput] = useState('Custom Section');

  // Reset modal state when closing through a user action
  const handleClose = useCallback(() => {
    setIsCustomConfigMode(false);
    setSearchQuery('');
    setShowUsed(false);
    onClose();
  }, [onClose]);

  // Escape key closes drawer
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, handleClose]);

  const handleCardClick = (section: SectionDef) => {
    if (section.id === 'custom') {
      setIsCustomConfigMode(true);
      return;
    }

    onAdd(section.type, section.label);
    handleClose();
  };

  const handleCustomConfirm = () => {
    const title = customTitleInput.trim() || 'Custom Section';

    onAddCustom?.(customFields, title);
    handleClose();
  };

  const filteredSections = SECTIONS.filter((section) =>
    section.label.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isSectionUsed = (sec: SectionDef) => {
    return usedSectionLabels.some((label) => {
      const normL = label.toLowerCase().trim();
      const normLabel = sec.label.toLowerCase().trim();

      if (normL === normLabel) return true;

      if (
        sec.id === 'certifications' &&
        (normL === 'certification' || normL === 'certifications')
      ) {
        return true;
      }

      if (
        sec.id === 'projects' &&
        (normL === 'project' || normL === 'projects')
      ) {
        return true;
      }

      return false;
    });
  };

  const unusedSections = filteredSections.filter(
    (section) => !isSectionUsed(section)
  );

  const usedSections = filteredSections.filter(
    (section) => isSectionUsed(section)
  );

  // Prevent rendering the portal during server-side rendering
  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      {/* Subtle backdrop overlay */}
      <div
        className={`fixed inset-0 z-[9998] bg-black/25 backdrop-blur-[1px] transition-opacity duration-300 ${isOpen
            ? 'opacity-100'
            : 'opacity-0 pointer-events-none'
          }`}
        onClick={handleClose}
        aria-hidden="true"
      />

      {/* Left-side Single-Column Drawer */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-[9999] w-[350px] sm:w-[370px] max-w-[90vw] bg-white shadow-2xl flex flex-col border-r border-gray-200 transition-transform duration-300 ease-out select-none ${isOpen
            ? 'translate-x-0'
            : '-translate-x-full pointer-events-none'
          }`}
        onClick={(e) => e.stopPropagation()}
        aria-label="Add Section Drawer"
      >
        {/* Drawer Header */}
        <div className="p-4 sm:p-5 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#2DC08D]/15 text-[#2DC08D] flex items-center justify-center font-bold">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
            </div>

            <div>
              <h2 className="text-[16px] font-bold text-gray-900 leading-tight">
                {isCustomConfigMode ? 'Configure Section' : 'Add Section'}
              </h2>

              <p className="text-[11px] text-gray-500 mt-0.5">
                {isCustomConfigMode
                  ? 'Customize layout options'
                  : 'Choose a section from the list'}
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors text-lg"
            aria-label="Close drawer"
          >
            ✕
          </button>
        </div>

        {/* Content area: either Custom Config or Single-Column List */}
        {isCustomConfigMode ? (
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 flex flex-col justify-between">
            <div className="space-y-5">
              <button
                onClick={() => setIsCustomConfigMode(false)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2DC08D] hover:underline"
              >
                ← Back to all sections
              </button>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1.5">
                  Section Title
                </label>

                <input
                  type="text"
                  value={customTitleInput}
                  onChange={(e) => setCustomTitleInput(e.target.value)}
                  placeholder="e.g. Certifications, Key Projects..."
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#2DC08D]/20 focus:border-[#2DC08D]"
                />
              </div>

              <div>
                <span className="block text-xs font-bold text-gray-700 mb-2">
                  Included Fields
                </span>

                <div className="space-y-2 bg-gray-50 p-3 rounded-xl border border-gray-100">
                  <label className="flex items-center justify-between text-xs font-medium text-gray-700 cursor-pointer">
                    <span>Title / Heading</span>
                    <input
                      type="checkbox"
                      checked
                      disabled
                      className="rounded text-[#2DC08D]"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs font-medium text-gray-700 cursor-pointer">
                    <span>Description / Bullets</span>
                    <input
                      type="checkbox"
                      checked={customFields.description}
                      onChange={(e) =>
                        setCustomFields((f) => ({
                          ...f,
                          description: e.target.checked,
                        }))
                      }
                      className="rounded text-[#2DC08D]"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs font-medium text-gray-700 cursor-pointer">
                    <span>Date Period</span>
                    <input
                      type="checkbox"
                      checked={customFields.date}
                      onChange={(e) =>
                        setCustomFields((f) => ({
                          ...f,
                          date: e.target.checked,
                        }))
                      }
                      className="rounded text-[#2DC08D]"
                    />
                  </label>

                  <label className="flex items-center justify-between text-xs font-medium text-gray-700 cursor-pointer">
                    <span>Bullet Icon</span>
                    <input
                      type="checkbox"
                      checked={customFields.icon}
                      onChange={(e) =>
                        setCustomFields((f) => ({
                          ...f,
                          icon: e.target.checked,
                        }))
                      }
                      className="rounded text-[#2DC08D]"
                    />
                  </label>
                </div>
              </div>

              {/* Live Mini Preview */}
              <div>
                <span className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1.5">
                  Live Preview
                </span>

                <div className="p-3 bg-white border border-gray-200 rounded-lg shadow-2xs">
                  <div className="border-b-2 border-gray-800 pb-1 mb-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-gray-900">
                      {customTitleInput || 'CUSTOM TITLE'}
                    </span>
                  </div>

                  <div className="text-[11px] text-gray-600 flex justify-between font-semibold">
                    <span>Sample Entry</span>

                    {customFields.date && (
                      <span className="text-[10px] text-gray-400">
                        2023 - Present
                      </span>
                    )}
                  </div>

                  {customFields.description && (
                    <p className="text-[10px] text-gray-500 mt-1">
                      Brief summary highlighting achievements and core responsibilities.
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex gap-2">
              <button
                onClick={() => setIsCustomConfigMode(false)}
                className="flex-1 py-2.5 px-3 border border-gray-200 text-gray-600 hover:bg-gray-50 rounded-xl text-xs font-semibold transition-colors"
              >
                Cancel
              </button>

              <button
                onClick={handleCustomConfirm}
                className="flex-1 py-2.5 px-3 bg-[#2DC08D] hover:bg-[#25a87a] text-white rounded-xl text-xs font-bold shadow-sm transition-colors"
              >
                Add Section
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Search filter */}
            <div className="px-4 py-3 border-b border-gray-100 bg-gray-50/60 shrink-0">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search sections..."
                  className="w-full pl-8 pr-7 py-1.5 bg-white border border-gray-200 rounded-lg text-xs text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-[#2DC08D] focus:border-[#2DC08D]"
                />

                <svg
                  className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <circle cx="11" cy="11" r="8" strokeWidth="2" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" strokeWidth="2" />
                </svg>

                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 text-xs"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Single Column Scrollable List */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3.5">
              {unusedSections.map((sec) => (
                <div
                  key={sec.id}
                  onClick={() => handleCardClick(sec)}
                  className="group relative bg-white rounded-xl border border-gray-200 hover:border-[#2DC08D] hover:shadow-md transition-all duration-200 p-3 cursor-pointer text-left"
                >
                  <div className="flex items-center justify-end mb-2">
                    <span className="text-[11px] font-semibold text-[#2DC08D] bg-[#2DC08D]/10 px-2.5 py-0.5 rounded-full group-hover:bg-[#2DC08D] group-hover:text-white transition-colors">
                      + Add
                    </span>
                  </div>

                  {/* Section Visual Preview */}
                  <div className="w-full h-[132px] rounded-lg overflow-hidden border border-gray-100 bg-white relative">
                    <SectionPreview>{sec.preview}</SectionPreview>
                  </div>
                </div>
              ))}

              {unusedSections.length === 0 && (
                <div className="text-center py-8 text-xs text-gray-400">
                  No matching sections found.
                </div>
              )}

              {/* Already used sections collapsible */}
              {usedSections.length > 0 && (
                <div className="pt-2 border-t border-gray-100">
                  <button
                    onClick={() => setShowUsed((prev) => !prev)}
                    className="w-full flex items-center justify-between py-2 text-xs font-semibold text-gray-500 hover:text-gray-800 transition-colors"
                  >
                    <span>
                      Already added to resume ({usedSections.length})
                    </span>
                    <span>{showUsed ? '▴' : '▾'}</span>
                  </button>

                  {showUsed && (
                    <div className="space-y-3 pt-2">
                      {usedSections.map((sec) => (
                        <div
                          key={sec.id}
                          className="relative bg-gray-50 rounded-xl border border-gray-200 p-3 opacity-60 text-left"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[13px] font-bold text-gray-600">
                              {sec.label}
                            </span>

                            <span className="text-[10px] font-semibold bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
                              In Resume
                            </span>
                          </div>

                          <div className="w-full h-[100px] rounded-lg overflow-hidden border border-gray-200 bg-white relative">
                            <SectionPreview>{sec.preview}</SectionPreview>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </aside>
    </>,
    document.body
  );
}
