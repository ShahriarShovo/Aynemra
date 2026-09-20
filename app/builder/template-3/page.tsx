 'use client';
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useHistory } from './hooks/useHistory';
import BuilderNavbar from './components/BuilderNavbar';
import ResumeCanvas from './components/ResumeCanvas';
import RightSidebar from './components/RightSidebar';
import RearrangeModal from './components/RearrangeModal';
import PreviewModalT3 from './components/PreviewModalT3';
import AuthModal from './components/AuthModal';
import DesignSidebar from './components/DesignSidebar';
import ResetConfirmModal from './components/ResetConfirmModal';
import { ResumeData, Section, DesignSettings } from './types';
import { defaultResumeData, defaultSections } from './defaults';
import { exportToPdf } from './components/pdfExport';
import PagedEditorShell from './components/PagedView';
import { A4_W } from './a4';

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
  const [appState, setAppState, history] = useHistory({
    resumeData: defaultResumeData,
    sections: defaultSections,
    designSettings: defaultDesignSettings,
  });
  
  const { resumeData, sections, designSettings } = appState;
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let savedData = defaultResumeData;
    let savedSections = defaultSections;
    let savedDesign = defaultDesignSettings;
    
    const d = localStorage.getItem('t3-resume-data');
    if (d) try { savedData = JSON.parse(d); } catch (e) {}

    const s = localStorage.getItem('t3-sections');
    if (s) try { savedSections = JSON.parse(s); } catch (e) {}

    const ds = localStorage.getItem('t3-design-settings');
    if (ds) try { savedDesign = JSON.parse(ds); } catch (e) {}
    
    history.reset({
      resumeData: savedData,
      sections: savedSections,
      designSettings: savedDesign,
    });
    
    setIsLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('t3-resume-data', JSON.stringify(resumeData));
      localStorage.setItem('t3-sections', JSON.stringify(sections));
      localStorage.setItem('t3-design-settings', JSON.stringify(designSettings));
    }
  }, [resumeData, sections, designSettings, isLoaded]);

  const handleReset = useCallback(() => {
    localStorage.removeItem('t3-resume-data');
    localStorage.removeItem('t3-sections');
    localStorage.removeItem('t3-design-settings');
    history.reset({
      resumeData: defaultResumeData,
      sections: defaultSections,
      designSettings: defaultDesignSettings,
    });
    setStatusMessage('Resume reset to default');
  }, [history]);
  const [showDesignSidebar, setShowDesignSidebar] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [showRearrange, setShowRearrange] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isAtsMode, setIsAtsMode] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);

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
    setAppState(prev => ({ ...prev, resumeData: data }));
  }, [setAppState]);

  const handleReorder = useCallback((newSections: Section[]) => {
    setAppState(prev => ({ ...prev, sections: newSections }));
  }, [setAppState]);

  const handleSectionsChange = useCallback((newOrder: string[]) => {
    setAppState(prev => {
      const map = new Map(prev.sections.map(section => [section.id, section]));
      return { ...prev, sections: newOrder.map(id => map.get(id) ?? { id, label: id }) };
    });
  }, [setAppState]);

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
    showStatus('Preparing PDF download…');

    // Clear active section and enable preview/export mode to hide placeholders/borders
    setActiveSection(null);
    setIsExportingPdf(true);

    // Give React time (800 ms) to flush the clean export UI state
    setTimeout(async () => {
      try {
        const element = document.querySelector('.canvas-container') as HTMLElement;
        if (!element) throw new Error('Resume canvas not found');

        await exportToPdf(element, 'Professional_Resume.pdf', (msg) => showStatus(msg));
        showStatus('✓ Download complete!');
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
      className="flex flex-col h-screen overflow-hidden bg-[#F5F5F5]"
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
          onReset={() => setShowResetModal(true)}
          onRearrange={() => setShowRearrange(true)}
          onFixResume={handleFixResume}
          onCheckTailor={handleCheckTailor}
          onTemplates={handleTemplates}
          onDesign={handleDesign}
          onUndo={history.undo}
          onRedo={history.redo}
          canUndo={history.canUndo}
          canRedo={history.canRedo}
        />
      </div>

      <div className="flex flex-1 overflow-hidden relative min-h-0">
        <DesignSidebar 
          isOpen={showDesignSidebar} 
          onClose={() => setShowDesignSidebar(false)} 
          settings={designSettings} 
          onChange={(patch) => setAppState(p => ({ ...p, designSettings: { ...p.designSettings, ...patch } }))} 
        />

        {/* Scrollable canvas area */}
        <main className="flex-1 overflow-y-auto py-8 px-4 flex flex-col justify-start items-center">
          {/* wrapper exposes the scaled footprint; inner has the true A4 layout */}
          <div style={{ width: A4_W * 1 }}>
            <div
              style={{ width: A4_W, transform: `scale(1)`, transformOrigin: 'top left' }}
              className={isExportingPdf ? 'pointer-events-none' : ''}
            >
                <div className={`resume-canvas-wrapper w-full flex justify-center ${isExportingPdf ? 'exporting-pdf' : ''}`}>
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
            </div>
          </div>
          {/* Footer lives inside the scroll area — visible when scrolled to bottom */}
          <footer className="w-full border-t border-gray-200 bg-white/80 py-3 px-6 text-center text-[12px] text-gray-400 mt-8">
            Resumes recruiters love
          </footer>
        </main>

        {/* Right sidebar — outside scroll container, always visible */}
        <RightSidebar
          onPreview={handlePreview}
          onDownload={handleDownload}
          onShareLink={handleShareLink}
          onShare={handleShare}
          onPremium={handlePremium}
        />
      </div>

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

      <PreviewModalT3
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        data={resumeData}
        sectionOrder={sectionOrder}
        designSettings={designSettings}
      />
      
      <AuthModal
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
        onLogin={handleLogin}
      />
      {showResetModal && (
        <ResetConfirmModal onConfirm={handleReset} onCancel={() => setShowResetModal(false)} />
      )}
    </div>
  );
}
