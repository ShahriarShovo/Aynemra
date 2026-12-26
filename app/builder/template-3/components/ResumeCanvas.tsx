'use client';
import React, { useState, useCallback, useRef } from 'react';
import { nanoid } from 'nanoid';
import { ResumeData, CustomSection, CustomSectionFields, DesignSettings } from '../types';
import { A4_W, A4_H } from '../a4';
import { defaultDesignSettings } from '../defaults';

import { HeaderSection } from './sections/HeaderSection';
import { SummarySection } from './sections/SummarySection';
import { ExperienceSection } from './sections/ExperienceSection';
import { EducationSection } from './sections/EducationSection';
import { SkillsSection } from './sections/SkillsSection';
import { KeyAchievementsSection } from './sections/KeyAchievementsSection';
import { CertificationSection } from './sections/CertificationSection';
import { ProjectsSection } from './sections/ProjectsSection';
import { LanguagesSection } from './sections/LanguagesSection';
import { StrengthsSection } from './sections/StrengthsSection';
import { IndustryExpertiseSection } from './sections/IndustryExpertiseSection';
import { VolunteeringSection } from './sections/VolunteeringSection';
import { InterestsSection } from './sections/InterestsSection';
import { MyTimeSection } from './sections/MyTimeSection';
import { FindMeOnlineSection } from './sections/FindMeOnlineSection';
import { AwardsSection } from './sections/AwardsSection';
import { ReferencesSection } from './sections/ReferencesSection';
import { MyLifePhilosophySection } from './sections/MyLifePhilosophySection';
import { PublicationsSection } from './sections/PublicationsSection';
import { BooksSection } from './sections/BooksSection';
import { AdditionalExperienceSection } from './sections/AdditionalExperienceSection';
import { AdditionalSkillsSection } from './sections/AdditionalSkillsSection';
import { SignatureSection } from './sections/SignatureSection';
import { CustomSectionRenderer } from './sections/CustomSectionRenderer';

import SectionDivider from './canvas/SectionDivider';
import AddSectionModal from './modals/AddSectionModal';

export const DEFAULT_SECTION_LABELS: Record<string, string> = {
  summary: 'PROFESSIONAL SUMMARY',
  experience: 'WORK EXPERIENCE',
  education: 'EDUCATION',
  keyAchievements: 'KEY ACHIEVEMENTS',
  skills: 'SKILLS & COMPETENCIES',
  certification: 'CERTIFICATION',
  projects: 'PROJECTS',
  languages: 'LANGUAGES',
  strengths: 'STRENGTHS',
  industryExpertise: 'INDUSTRY EXPERTISE',
  volunteering: 'VOLUNTEERING',
  interests: 'INTERESTS',
  myTime: 'MY TIME',
  awards: 'AWARDS',
  references: 'REFERENCES',
  myLifePhilosophy: 'MY LIFE PHILOSOPHY',
  publications: 'PUBLICATIONS',
  books: 'BOOKS',
  additionalExperience: 'ADDITIONAL EXPERIENCE',
  additionalSkills: 'ADDITIONAL SKILLS',
  signature: 'SIGNATURE',
};

interface Props {
  labels?: Record<string, string>;
  onLabelsChange?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  data: ResumeData;
  sectionOrder: string[];
  activeSection: string | null;
  onSectionClick: (id: string) => void;
  onChange: (data: ResumeData) => void;
  onSectionsChange: (order: string[]) => void;
  isPreviewMode?: boolean;
  isAtsMode?: boolean;
  designSettings?: DesignSettings;
  hideBranding?: boolean;
  isDragActive?: boolean;
  onDropSection?: (payload: { type: string; label: string }, afterIdx?: number | null) => void;
}

export default function ResumeCanvas({
  data,
  sectionOrder,
  activeSection,
  onSectionClick,
  onChange,
  onSectionsChange,
  isPreviewMode = false,
  isAtsMode = false,
  designSettings,
  labels: labelsProp,
  onLabelsChange,
  isDragActive = false,
  onDropSection,
}: Props) {
  const [activeEntry, setActiveEntry] = useState<string | null>(null);
  const [datePickerId, setDatePickerId] = useState<string | null>(null);
  const [sectionModalOpen, setSectionModalOpen] = useState(false);
  const [insertIndex, setInsertIndex] = useState<number | null>(null);
  const [isCanvasDropOver, setIsCanvasDropOver] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  // page.tsx থেকে labels এলে editor ও preview একই heading দেখায়
  const [innerLabels, setInnerLabels] = useState<Record<string, string>>(DEFAULT_SECTION_LABELS);
  const labels = labelsProp ?? innerLabels;
  const setLabels = onLabelsChange ?? setInnerLabels;

  const liveLabels = React.useMemo(() => {
    const customMap = new Map((data.customSections || []).map(section => [section.id, section.label]));
    const next = { ...labels };
    for (const [id, label] of customMap.entries()) {
      next[id] = label;
    }
    for (const id of sectionOrder) {
      if (customMap.has(id)) next[id] = customMap.get(id)!;
    }
    return next;
  }, [data.customSections, labels, sectionOrder]);

  const up = useCallback(
    (p: Partial<ResumeData>) => onChange({ ...data, ...p }),
    [data, onChange]
  );

  const setLabel = (id: string, v: string) => setLabels(p => ({ ...p, [id]: v }));

  const clickSection = (id: string) => {
    onSectionClick(id);
    if (activeSection !== id) setActiveEntry(null);
  };

  const removeSection = (id: string) => {
    onSectionsChange(sectionOrder.filter(s => s !== id));
    setLabels(prev => {
      const next = { ...prev };
      // আবার add করলে যেন heading ফাঁকা না থাকে
      if (DEFAULT_SECTION_LABELS[id]) next[id] = DEFAULT_SECTION_LABELS[id];
      else delete next[id];
      return next;
    });
    if (activeSection === id) onSectionClick('header');
  };

  const moveEntryByIndex = (arrKey: keyof ResumeData, fromIndex: number, direction: number) => {
    const arr = data[arrKey] as Array<Record<string, unknown>> | undefined;
    if (!arr || fromIndex < 0 || fromIndex >= arr.length) return;
    const toIndex = fromIndex + direction;
    if (toIndex < 0 || toIndex >= arr.length) return;
    const next = [...arr];
    const [item] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, item);
    up({ [arrKey]: next } as Partial<ResumeData>);
  };

  const deleteEntryByIndex = (arrKey: keyof ResumeData, index: number) => {
    const arr = data[arrKey] as Array<Record<string, unknown>> | undefined;
    if (!arr || index < 0 || index >= arr.length) return;
    const next = arr.filter((_, i) => i !== index);
    up({ [arrKey]: next } as Partial<ResumeData>);
  };

  const reorderEntryByIndex = (arrKey: keyof ResumeData, fromIndex: number, toIndex: number) => {
    const arr = data[arrKey] as Array<Record<string, unknown>> | undefined;
    if (!arr || fromIndex < 0 || fromIndex >= arr.length || toIndex < 0 || toIndex >= arr.length) return;
    if (fromIndex === toIndex) return;
    const next = [...arr];
    const [item] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, item);
    up({ [arrKey]: next } as Partial<ResumeData>);
  };

  const usedSectionLabels = React.useMemo(
    () => sectionOrder.map(id => liveLabels[id] || data.customSections?.find(s => s.id === id)?.label || id),
    [sectionOrder, liveLabels, data.customSections]
  );

  const handleAddSectionFromModal = (type: string, title: string) => {
    let id = type;
    if (type === 'certifications') id = 'certification';

    const currentOrder = [...sectionOrder];
    const nextId = type === 'custom' || currentOrder.includes(id) ? `custom-${nanoid(6)}` : id;
    const idx = insertIndex !== null ? insertIndex : currentOrder.length;
    const nextOrder = [...currentOrder];
    nextOrder.splice(idx, 0, nextId);

    const updatedData: ResumeData = { ...data };

    if (type === 'languages' && (!data.languages || data.languages.length === 0)) {
      updatedData.languages = [{ id: nanoid(), name: '', level: 5, label: 'Proficient' }];
    } else if (type === 'strengths' && (!data.strengths || data.strengths.length === 0)) {
      updatedData.strengths = [{ id: nanoid(), label: '', description: '' }];
    } else if (type === 'industryExpertise' && (!data.industryExpertise || data.industryExpertise.length === 0)) {
      updatedData.industryExpertise = [{ id: nanoid(), label: '', level: 0.5 }];
    } else if (type === 'volunteering' && (!data.volunteering || data.volunteering.length === 0)) {
      updatedData.volunteering = [{ id: nanoid(), organization: '', title: '', datePeriod: '', description: '' }];
    } else if (type === 'interests' && (!data.interests || data.interests.length === 0)) {
      updatedData.interests = [{ id: nanoid(), icon: '♥', text: '' }];
    } else if (type === 'myTime' && (!data.myTime || data.myTime.length === 0)) {
      updatedData.myTime = Array.from({ length: 6 }).map(() => ({ id: nanoid(), label: '' }));
    } else if (type === 'findMeOnline' && (!data.socialNetworks || data.socialNetworks.length === 0)) {
      updatedData.socialNetworks = [{ id: nanoid(), networkId: 'linkedin', name: 'LinkedIn', username: '' }];
    } else if (type === 'awards' && (!data.awards || data.awards.length === 0)) {
      updatedData.awards = [{ id: nanoid(), title: '', issuer: '', date: '' }];
    } else if (type === 'references' && (!data.references || data.references.length === 0)) {
      updatedData.references = [{ id: nanoid(), name: '', company: '', phone: '', email: '' }];
      updatedData.referencesSettings = { showContact: true };
    } else if (type === 'myLifePhilosophy' && (!data.myLifePhilosophy || data.myLifePhilosophy.length === 0)) {
      updatedData.myLifePhilosophy = [{ id: nanoid(), quote: '', author: '' }];
    } else if (type === 'publications' && (!data.publications || data.publications.length === 0)) {
      updatedData.publications = [{ id: nanoid(), company: '', url: '', datePeriod: '', articleName: '', authors: '', description: '' }];
    } else if (type === 'books' && (!data.books || data.books.length === 0)) {
      updatedData.books = [{ id: nanoid(), title: '', author: '' }];
    } else if (type === 'additionalExperience' && (!data.additionalExperience || data.additionalExperience.length === 0)) {
      updatedData.additionalExperience = [{ id: nanoid(), company: '', title: '', location: '', datePeriod: '', bullets: [''] }];
    } else if (type === 'additionalSkills' && (!data.additionalSkills || data.additionalSkills.length === 0)) {
      updatedData.additionalSkills = [{ id: nanoid(), label: '', skills: [] }];
    } else if ((type === 'certification' || type === 'certifications') && (!data.certification || data.certification.length === 0)) {
      updatedData.certification = [{ id: nanoid(), courseTitle: 'Google Analytics Individual Qualification', institution: 'Google' }];
    } else if (type === 'projects' && (!data.projects || data.projects.length === 0)) {
      updatedData.projects = [{ id: nanoid(), name: 'Tesla Model S for Kids', location: 'Remote', datePeriod: '2021 - 2022', outcome: 'Designed battery management system and improved efficiency by 20%.' }];
    } else if (type === 'additionalPublications') {
      const pubEntry = { id: nanoid(), company: 'Dublin Globe', url: 'www.dublinglobe.com/101', datePeriod: '2022', articleName: 'Dublin 101', authors: '', description: 'An intro to the startup ecosystem of Dublin.' };
      updatedData.publications = [...(data.publications || []), pubEntry];
    } else if (type === 'signature' && (!data.signature || data.signature.length === 0)) {
      updatedData.signature = [{
        id: nanoid(), imageUrl: null, fullName: data.header?.name || '',
        showDate: true, dateText: new Date().toLocaleDateString(),
      }];
    }

    onChange(updatedData);
    onSectionsChange(nextOrder);
    setLabels(p => ({ ...p, [nextId]: title }));
    onSectionClick(nextId);

    setSectionModalOpen(false);
    setInsertIndex(null);
  };

  const handleAddCustomSectionFromModal = (fields: CustomSectionFields, customTitle: string) => {
    const title = customTitle.trim() || 'Custom Section';
    const id = `custom-${nanoid(6)}`;
    const newSection: CustomSection = {
      id,
      label: title,
      fields,
      entries: [
        {
          id: nanoid(),
          title: fields.title ? title : 'Title',
          datePeriod: fields.date ? 'Date' : undefined,
          icon: fields.icon ? '◈' : undefined,
          bullets: fields.description ? ['Description'] : [],
        },
      ],
    };

    const idx = insertIndex !== null ? insertIndex : sectionOrder.length;
    const nextOrder = [...sectionOrder];
    nextOrder.splice(idx, 0, id);

    onChange({
      ...data,
      customSections: [...(data.customSections || []), newSection],
    });
    onSectionsChange(nextOrder);
    setLabels(p => ({ ...p, [id]: title }));
    onSectionClick(id);

    setSectionModalOpen(false);
    setInsertIndex(null);
  };

  const handleOpenAddSectionModal = (index: number) => {
    setInsertIndex(index);
    setSectionModalOpen(true);
  };

  const handleAddSpecificSection = (targetId: string, index: number) => {
    if (!sectionOrder.includes(targetId)) {
      const nextOrder = [...sectionOrder];
      nextOrder.splice(index + 1, 0, targetId);

      const updatedData: ResumeData = { ...data };
      if (targetId === 'languages' && (!data.languages || data.languages.length === 0)) {
        updatedData.languages = [{ id: nanoid(), name: '', level: 5, label: 'Proficient' }];
      } else if (targetId === 'strengths' && (!data.strengths || data.strengths.length === 0)) {
        updatedData.strengths = [{ id: nanoid(), label: '', description: '' }];
      } else if (targetId === 'industryExpertise' && (!data.industryExpertise || data.industryExpertise.length === 0)) {
        updatedData.industryExpertise = [{ id: nanoid(), label: '', level: 0.5 }];
      } else if (targetId === 'volunteering' && (!data.volunteering || data.volunteering.length === 0)) {
        updatedData.volunteering = [{ id: nanoid(), organization: '', title: '', datePeriod: '', description: '' }];
      } else if (targetId === 'interests' && (!data.interests || data.interests.length === 0)) {
        updatedData.interests = [{ id: nanoid(), icon: '♥', text: '' }];
      } else if (targetId === 'myTime' && (!data.myTime || data.myTime.length === 0)) {
        updatedData.myTime = Array.from({ length: 6 }).map(() => ({ id: nanoid(), label: '' }));
      } else if (targetId === 'findMeOnline' && (!data.socialNetworks || data.socialNetworks.length === 0)) {
        updatedData.socialNetworks = [{ id: nanoid(), networkId: 'linkedin', name: 'LinkedIn', username: '' }];
      } else if (targetId === 'awards' && (!data.awards || data.awards.length === 0)) {
        updatedData.awards = [{ id: nanoid(), title: '', issuer: '', date: '' }];
      } else if (targetId === 'references' && (!data.references || data.references.length === 0)) {
        updatedData.references = [{ id: nanoid(), name: '', company: '', phone: '', email: '' }];
        updatedData.referencesSettings = { showContact: true };
      } else if (targetId === 'myLifePhilosophy' && (!data.myLifePhilosophy || data.myLifePhilosophy.length === 0)) {
        updatedData.myLifePhilosophy = [{ id: nanoid(), quote: '', author: '' }];
      } else if (targetId === 'publications' && (!data.publications || data.publications.length === 0)) {
        updatedData.publications = [{ id: nanoid(), company: '', url: '', datePeriod: '', articleName: '', authors: '', description: '' }];
      } else if (targetId === 'books' && (!data.books || data.books.length === 0)) {
        updatedData.books = [{ id: nanoid(), title: '', author: '' }];
      } else if (targetId === 'additionalExperience' && (!data.additionalExperience || data.additionalExperience.length === 0)) {
        updatedData.additionalExperience = [{ id: nanoid(), company: '', title: '', location: '', datePeriod: '', bullets: [''] }];
      } else if (targetId === 'additionalSkills' && (!data.additionalSkills || data.additionalSkills.length === 0)) {
        updatedData.additionalSkills = [{ id: nanoid(), label: '', skills: [] }];
      } else if (targetId === 'signature' && (!data.signature || data.signature.length === 0)) {
        updatedData.signature = [{
          id: nanoid(), imageUrl: null, fullName: data.header?.name || '',
          showDate: true, dateText: new Date().toLocaleDateString(),
        }];
      }
      onChange(updatedData);

      onSectionsChange(nextOrder);
    }
    onSectionClick(targetId);
  };

  const commonProps = {
    data,
    onChange,
    activeSection,
    activeEntry,
    setActiveEntry,
    labels: liveLabels,
    onLabelChange: setLabel,
    onSectionClick: clickSection,
    sectionOrder,
    onSectionsChange,
    isPreviewMode,
    isAtsMode,
    designSettings,
    removeSection,
    moveEntryByIndex,
    deleteEntryByIndex,
    reorderEntryByIndex,
    datePickerId,
    openDatePicker: (id: string) => setDatePickerId(prev => (prev === id ? null : id)),
    closeDatePicker: () => setDatePickerId(null),
  };

  const sectionRenderers: Record<string, () => React.ReactNode> = {
    header: () => <HeaderSection {...commonProps} />,
    summary: () => <SummarySection {...commonProps} />,
    experience: () => <ExperienceSection {...commonProps} />,
    education: () => <EducationSection {...commonProps} />,
    keyAchievements: () => <KeyAchievementsSection {...commonProps} />,
    skills: () => <SkillsSection {...commonProps} />,
    certification: () => <CertificationSection {...commonProps} />,
    projects: () => <ProjectsSection {...commonProps} />,
    languages: () => <LanguagesSection {...commonProps} />,
    strengths: () => <StrengthsSection {...commonProps} />,
    industryExpertise: () => <IndustryExpertiseSection {...commonProps} />,
    volunteering: () => <VolunteeringSection {...commonProps} />,
    interests: () => <InterestsSection {...commonProps} />,
    myTime: () => <MyTimeSection {...commonProps} />,
    findMeOnline: () => <FindMeOnlineSection {...commonProps} />,
    awards: () => <AwardsSection {...commonProps} />,
    references: () => <ReferencesSection {...commonProps} />,
    myLifePhilosophy: () => <MyLifePhilosophySection {...commonProps} />,
    publications: () => <PublicationsSection {...commonProps} />,
    books: () => <BooksSection {...commonProps} />,
    additionalExperience: () => <AdditionalExperienceSection {...commonProps} />,
    additionalSkills: () => <AdditionalSkillsSection {...commonProps} />,
    signature: () => <SignatureSection {...commonProps} />,
  };

  data.customSections?.forEach((cs: CustomSection) => {
    sectionRenderers[cs.id] = () => <CustomSectionRenderer {...commonProps} section={cs} />;
  });

  const ds: DesignSettings = designSettings || defaultDesignSettings;
  const scale = (ds.pageMargins || 3) / 3;
  const secSpacingMap: Record<number, string> = { 1: '6px', 2: '10px', 3: '14px', 4: '20px', 5: '28px' };

  return (
    <div
      ref={canvasRef}
      className={`canvas-container bg-white shadow-xl w-full relative ${isPreviewMode ? 't3-preview pointer-events-none' : 't3-editor pointer-events-auto'
        } ${isAtsMode ? 'ats-mode' : ''} text-gray-800 flex flex-col font-sans mb-10`}
      style={{
        width: A4_W,
        minHeight: `${A4_H}px`,
        fontFamily: `"${ds.fontFamily || 'Rubik'}", sans-serif`,
        backgroundImage:
          ds.backgroundPattern && ds.backgroundPattern !== 'none'
            ? `url('/patterns/${ds.backgroundPattern}.svg')`
            : 'none',
        backgroundSize: '100% auto',
        backgroundRepeat: 'repeat-y',
        '--theme-color': ds.themeColor || '#2DC08D',
        '--theme-color-10': `${ds.themeColor || '#2DC08D'}1a`,
        '--theme-color-30': `${ds.themeColor || '#2DC08D'}4d`,
        '--theme-color-60': `${ds.themeColor || '#2DC08D'}99`,
        '--section-spacing': secSpacingMap[ds.sectionSpacing] || '14px',
        '--font-scale': ds.fontSize === 1 ? '0.9' : ds.fontSize === 3 ? '1.1' : '1',
      } as React.CSSProperties}
      onDragOver={(e) => {
        if (!isDragActive || !e.dataTransfer.types.includes('application/x-t1-section')) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
        if (!isCanvasDropOver) setIsCanvasDropOver(true);
      }}
      onDragLeave={(e) => {
        if (canvasRef.current && !canvasRef.current.contains(e.relatedTarget as Node)) {
          setIsCanvasDropOver(false);
        }
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsCanvasDropOver(false);
        const raw = e.dataTransfer.getData('application/x-t1-section');
        if (!raw) return;
        try {
          const payload = JSON.parse(raw);
          if (onDropSection) {
            onDropSection(payload, null);
          } else {
            handleAddSectionFromModal(payload.type, payload.label);
          }
        } catch {}
      }}
    >
      <style>{`
        .active-section-style { box-shadow: 0 0 0 1px rgba(45, 192, 141, 0.2), 0 4px 15px rgba(0,0,0,0.03); }
        .canvas-container .sec-head-title,
        .canvas-container .text-\[13px\] { font-size: calc(13px * var(--font-scale)) !important; }
        .canvas-container .text-\[14px\] { font-size: calc(14px * var(--font-scale)) !important; }
        .canvas-container .text-\[9px\] { font-size: calc(10px * var(--font-scale)) !important; }
        .canvas-container .text-\[10px\] { font-size: calc(12px * var(--font-scale)) !important; }
        .canvas-container .text-\[11px\] { font-size: calc(12px * var(--font-scale)) !important; }
        .canvas-container .text-\[12px\] { font-size: calc(12px * var(--font-scale)) !important; }
        .canvas-container .text-\[18px\] { font-size: calc(18px * var(--font-scale)) !important; }
        .canvas-container .text-\[22px\] { font-size: calc(22px * var(--font-scale)) !important; }
        .canvas-container .sec-wrapper {
          margin-bottom: var(--section-spacing);
        }

        .canvas-container .text-brand-green { color: var(--theme-color) !important; }
        .canvas-container .bg-brand-green { background-color: var(--theme-color) !important; }
        .canvas-container .border-brand-green { border-color: var(--theme-color) !important; }
        .canvas-container .border-brand-green\/30 { border-color: var(--theme-color-30) !important; }
        .canvas-container .border-brand-green\/40 { border-color: var(--theme-color-30) !important; }
        .canvas-container .border-brand-green\/60 { border-color: var(--theme-color-60) !important; }
        .canvas-container .border-brand-green\/70 { border-color: var(--theme-color-60) !important; }
        .canvas-container .bg-green-50\/10 { background-color: var(--theme-color-10) !important; }
        .canvas-container .bg-green-50\/30 { background-color: var(--theme-color-10) !important; }
        .canvas-container .bg-green-50\/40 { background-color: var(--theme-color-10) !important; }
        .canvas-container .bg-green-50 { background-color: var(--theme-color-10) !important; }
        .canvas-container .hover\:bg-brand-green-hover:hover { background-color: var(--theme-color-60) !important; }
        .canvas-container .hover\:bg-green-50:hover { background-color: var(--theme-color-10) !important; }
        .canvas-container .hover\:text-brand-green:hover { color: var(--theme-color) !important; }
        .canvas-container p,
        .canvas-container .t3-text,
        .canvas-container [contenteditable] {
          line-height: ${ds.lineHeight === 1 ? '1.3' : ds.lineHeight === 3 ? '1.65' : '1.45'} !important;
        }
        /* Editor-এর section box কোনো জায়গা দখল করবে না — তাই layout preview/PDF-এর সমান */
        .canvas-container.t3-editor .sec-wrapper {
          padding: 0 !important;
          border-width: 0 !important;
          min-height: 0 !important;
          box-shadow: none !important;
          outline: 1px dashed #e5e7eb;
          outline-offset: 4px;
        }
        .canvas-container.t3-editor .sec-wrapper:hover { outline-color: var(--theme-color-30); }
        .canvas-container.t3-editor .sec-wrapper.border-brand-green { outline: 2px solid var(--theme-color); }
      `}</style>
      <div
        className="flex-1 w-full relative"
        style={{
          paddingTop: `${40 * scale}px`,
          paddingBottom: `${28 * scale}px`,
          paddingLeft: `${40 * scale}px`,
          paddingRight: `${40 * scale}px`,
        }}
      >
        {sectionOrder.map((id, idx) => {
          const Renderer = sectionRenderers[id];
          const summaryIndex = sectionOrder.indexOf('summary');
          const shouldShowDivider =
            !isPreviewMode &&
            (summaryIndex >= 0
              ? idx >= summaryIndex && idx < sectionOrder.length - 1
              : idx < sectionOrder.length - 1);
          const nextSectionId = shouldShowDivider ? sectionOrder[idx + 1] : null;

          return (
            <React.Fragment key={id}>
              {Renderer ? Renderer() : null}
              {shouldShowDivider && nextSectionId && (
                <div
                  style={{
                    position: 'absolute',
                    left: `${40 * scale}px`,
                    right: `${40 * scale}px`,
                    height: 0,
                    marginTop: 'calc(var(--section-spacing) / -2)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    zIndex: 20,
                  }}
                >
                  <SectionDivider
                    accentColor={ds.themeColor || '#2DC08D'}
                    isDragActive={isDragActive}
                    onDropHere={(payload) => {
                      if (onDropSection) {
                        onDropSection(payload, idx);
                      } else {
                        handleAddSectionFromModal(payload.type, payload.label);
                      }
                    }}
                  />
                </div>
              )}
            </React.Fragment>
          );
        })}


      </div>

      <AddSectionModal
        isOpen={sectionModalOpen}
        onClose={() => setSectionModalOpen(false)}
        onAdd={handleAddSectionFromModal}
        onAddCustom={handleAddCustomSectionFromModal}
        usedSectionLabels={usedSectionLabels}
      />
    </div>
  );
}
