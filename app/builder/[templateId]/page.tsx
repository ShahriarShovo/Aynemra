 'use client';
import React, { useState, useCallback, useEffect, useRef } from 'react';
import BuilderNavbar from './components/BuilderNavbar';
import ResumeCanvas from './components/ResumeCanvas';
import RightSidebar from './components/RightSidebar';
import RearrangeModal from './components/RearrangeModal';
import PreviewModal from './components/PreviewModal';
import AuthModal from './components/AuthModal';
import DesignSidebar from './components/DesignSidebar';
import { ResumeData, Section, DesignSettings } from './types';
import { defaultResumeData, defaultSections } from './defaults';

const defaultDesignSettings: DesignSettings = {
  pageMargins: 3,
  sectionSpacing: 3,
  themeColor: '#2DC08D',
  fontFamily: 'Inter',
  fontSize: 2,
  lineHeight: 2,
  backgroundPattern: 'none',
  showBranding: true
};

export default function BuilderPage() {
  const [resumeData, setResumeData] = useState<ResumeData>(defaultResumeData);
  const [sections, setSections] = useState<Section[]>(defaultSections);
  const [designSettings, setDesignSettings] = useState<DesignSettings>(defaultDesignSettings);
  const [showDesignSidebar, setShowDesignSidebar] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [showRearrange, setShowRearrange] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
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
    const nextState = !showDesignSidebar;
    setShowDesignSidebar(nextState);
    if (nextState) {
      setIsAtsMode(false);
      showStatus('Design mode enabled.');
    }
  }, [showDesignSidebar, showStatus]);

  const handlePreview = useCallback(() => {
    setActiveSection(null);
    setShowPreview(true);
  }, []);

  const handleDownload = useCallback(() => {
    setShowAuth(true);
  }, []);

  const handleLogin = useCallback(async () => {
    setShowAuth(false);
    showStatus('Preparing direct PDF download...');
    
    // Clear active section and enable preview mode to hide placeholders/borders
    setActiveSection(null);
    setIsExportingPdf(true);
    
    // Give React plenty of time (800ms) to flush the clean UI state
    setTimeout(async () => {
      try {
        const { toJpeg } = await import('html-to-image');
        const { jsPDF } = await import('jspdf');
        
        const element = document.querySelector('.resume-canvas-wrapper') as HTMLElement;
        if (!element) throw new Error("Resume canvas not found");
        
        // Use JPEG with 0.85 quality to drastically reduce file size from 10MB+ to ~300KB
        const dataUrl = await toJpeg(element, { 
          quality: 0.85, 
          pixelRatio: 2,
          backgroundColor: '#ffffff'
        });
        
        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'px',
          format: 'a4'
        });
        
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (element.offsetHeight * pdfWidth) / element.offsetWidth;
        
        pdf.addImage(dataUrl, 'JPEG', 0, 0, pdfWidth, pdfHeight);
        pdf.save('Professional_Resume.pdf');
        
        showStatus('Download complete!');
      } catch (err) {
        console.error(err);
        showStatus('Failed to generate PDF.');
      } finally {
        setIsExportingPdf(false);
      }
    }, 800);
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
      <div>
        <BuilderNavbar
          onRearrange={() => setShowRearrange(true)}
          onFixResume={handleFixResume}
          onCheckTailor={handleCheckTailor}
          onTemplates={handleTemplates}
          onDesign={handleDesign}
        />
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        <DesignSidebar 
          isOpen={showDesignSidebar} 
          onClose={() => setShowDesignSidebar(false)} 
          settings={designSettings} 
          onChange={(patch) => setDesignSettings(p => ({ ...p, ...patch }))} 
        />
        <main className="flex-1 overflow-y-auto py-8 px-4 flex justify-center">
          <div className={`resume-canvas-wrapper w-full max-w-[794px] ${isExportingPdf ? 'exporting-pdf' : ''}`}>
            <ResumeCanvas
              data={resumeData}
              sectionOrder={sectionOrder}
              activeSection={activeSection}
              onSectionClick={handleSectionClick}
              onChange={handleChangeData}
              onSectionsChange={handleSectionsChange}
              isAtsMode={isAtsMode}
              isPreviewMode={isExportingPdf}
              designSettings={designSettings}
            />
          </div>
        </main>

        <div>
          <RightSidebar
            onPreview={handlePreview}
            onDownload={handleDownload}
            onShareLink={handleShareLink}
            onShare={handleShare}
            onPremium={handlePremium}
          />
        </div>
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

      <PreviewModal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        data={resumeData}
        sectionOrder={sectionOrder}
      />
      
      <AuthModal
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
        onLogin={handleLogin}
      />
    </div>
  );
}
