 'use client';
import React, { useState, useCallback, useEffect } from 'react';
import BuilderNavbar from './components/BuilderNavbar';
import ResumeCanvas from './components/ResumeCanvas';
import RightSidebar from './components/RightSidebar';
import RearrangeModal from './components/RearrangeModal';
import { ResumeData, Section } from './types';
import { defaultResumeData, defaultSections } from './defaults';

export default function BuilderPage() {
  const [resumeData, setResumeData] = useState<ResumeData>(defaultResumeData);
  const [sections, setSections] = useState<Section[]>(defaultSections);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [showRearrange, setShowRearrange] = useState(false);
  const [isAtsMode, setIsAtsMode] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!statusMessage) return;
    const timeoutId = window.setTimeout(() => setStatusMessage(null), 2200);
    return () => window.clearTimeout(timeoutId);
  }, [statusMessage]);

  const showStatus = useCallback((message: string) => setStatusMessage(message), []);

  const handleSectionClick = useCallback((id: string) => {
    setActiveSection(id);
  }, []);

  const handleChangeData = useCallback((data: ResumeData) => {
    setResumeData(data);
  }, []);

  const handleReorder = useCallback((newSections: Section[]) => {
    setSections(newSections);
  }, []);

  const handleSectionsChange = useCallback((newOrder: string[]) => {
    setSections(prev => {
      const map = new Map(prev.map(section => [section.id, section]));
      return newOrder.map(id => map.get(id) ?? { id, label: id });
    });
  }, []);

  const handleFixResume = useCallback(() => {
    setIsAtsMode(true);
    setActiveSection('summary');
    showStatus('ATS-friendly summary mode enabled.');
  }, [showStatus]);

  const handleCheckTailor = useCallback(() => {
    setActiveSection('summary');
    showStatus('Review the summary against the role description.');
  }, [showStatus]);

  const handleTemplates = useCallback(() => {
    setIsAtsMode(true);
    showStatus('Classic ATS template is active.');
  }, [showStatus]);

  const handleDesign = useCallback(() => {
    setIsAtsMode(prev => !prev);
    showStatus(isAtsMode ? 'Visual editor mode enabled.' : 'ATS mode enabled.');
  }, [isAtsMode, showStatus]);

  const handlePreview = useCallback(() => {
    setActiveSection('summary');
    showStatus('Preview is ready to be exported as a clean PDF-friendly resume.');
  }, [showStatus]);

  const handleDownload = useCallback(() => {
    showStatus('Download feature is ready for the export flow.');
  }, [showStatus]);

  const handleShareLink = useCallback(() => {
    showStatus('A shareable resume link can be created here.');
  }, [showStatus]);

  const handleShare = useCallback(() => {
    showStatus('Share options are available for your next export.');
  }, [showStatus]);

  const handlePremium = useCallback(() => {
    showStatus('Premium upgrades are available in the next release.');
  }, [showStatus]);

  const sectionOrder = sections.map(s => s.id);

  return (
    <div
      className="flex flex-col min-h-screen bg-[#F5F5F5]"
      onClick={(e) => {
        const target = e.target as HTMLElement;
        if (!document.body.contains(target)) return;
        if (target.closest('.resume-canvas-wrapper') === null) {
          setActiveSection(null);
        }
      }}
    >
      <BuilderNavbar
        onRearrange={() => setShowRearrange(true)}
        onFixResume={handleFixResume}
        onCheckTailor={handleCheckTailor}
        onTemplates={handleTemplates}
        onDesign={handleDesign}
      />

      <div className="flex flex-1 overflow-hidden">
        <main className="flex-1 overflow-y-auto py-8 px-4 flex justify-center">
          <div className="resume-canvas-wrapper w-full max-w-[794px]">
            <ResumeCanvas
              data={resumeData}
              sectionOrder={sectionOrder}
              activeSection={activeSection}
              onSectionClick={handleSectionClick}
              onChange={handleChangeData}
              onSectionsChange={handleSectionsChange}
              isAtsMode={isAtsMode}
            />
          </div>
        </main>

        <RightSidebar
          onPreview={handlePreview}
          onDownload={handleDownload}
          onShareLink={handleShareLink}
          onShare={handleShare}
          onPremium={handlePremium}
        />
      </div>

      <footer className="border-t border-gray-200 bg-white py-3 px-6 text-center text-[12px] text-gray-400">
        Resumes recruiters love
      </footer>

      {statusMessage && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-brand-green/15 bg-white/95 px-4 py-2 text-[12px] font-medium text-brand-charcoal shadow-lg backdrop-blur-sm">
          {statusMessage}
        </div>
      )}

      {showRearrange && (
        <RearrangeModal
          sections={sections}
          onReorder={handleReorder}
          onClose={() => setShowRearrange(false)}
        />
      )}
    </div>
  );
}
