'use client';
import React, { useState, useCallback } from 'react';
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

  const handleSectionClick = useCallback((id: string) => {
    setActiveSection(prev => prev === id ? null : id);
  }, []);

  const handleChangeData = useCallback((data: ResumeData) => {
    setResumeData(data);
  }, []);

  const handleReorder = useCallback((newSections: Section[]) => {
    setSections(newSections);
  }, []);

  const sectionOrder = sections.map(s => s.id);

  return (
    <div
      className="flex flex-col min-h-screen bg-[#F5F5F5]"
      onClick={(e) => {
        // Deselect when clicking outside the canvas
        if ((e.target as HTMLElement).closest('.resume-canvas-wrapper') === null) {
          setActiveSection(null);
        }
      }}
    >
      <BuilderNavbar onRearrange={() => setShowRearrange(true)} />

      <div className="flex flex-1 overflow-hidden">
        {/* Canvas area */}
        <main className="flex-1 overflow-y-auto py-8 px-4 flex justify-center">
          <div className="resume-canvas-wrapper w-full max-w-[794px]">
            <ResumeCanvas
              data={resumeData}
              sectionOrder={sectionOrder}
              activeSection={activeSection}
              onSectionClick={handleSectionClick}
              onChange={handleChangeData}
            />
          </div>
        </main>

        <RightSidebar />
      </div>

      {/* Bottom attribution */}
      <footer className="border-t border-gray-200 bg-white py-3 px-6 text-center text-[12px] text-gray-400">
        Resumes recruiters love
      </footer>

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
