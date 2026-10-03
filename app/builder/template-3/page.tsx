'use client';
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useHistory } from './hooks/useHistory';
import BuilderNavbar from './components/ui/BuilderNavbar';
import ResumeCanvas from './components/ResumeCanvas';
import RightSidebar from './components/ui/RightSidebar';
import RearrangeModal from './components/modals/RearrangeModal';
import PreviewModalT3 from './components/modals/PreviewModalT3';
import AuthModal from './components/modals/AuthModal';
import PaymentModal from './components/modals/PaymentModal';
import ShareModal from './components/modals/ShareModal';
import CanvasToolbar from './components/ui/CanvasToolbar';
import { useZoomPan } from './hooks/useZoomPan';
import DesignSidebar from './components/ui/DesignSidebar';
import ResetConfirmModal from './components/modals/ResetConfirmModal';
import CustomSectionConfigModal from './components/modals/CustomSectionConfigModal';
import PagedView from './components/ui/PagedView';
import { ResumeData, Section, DesignSettings } from './types';
import { defaultResumeData, defaultSections, } from './defaults';
import { A4_W } from './a4';
import { waitForLayout } from './waitForLayout';
import { preparePagedResume } from './preparePagedResume';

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
  const [showDesignSidebar, setShowDesignSidebar] = useState(false);
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [showRearrange, setShowRearrange] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const { zoom, setZoom, mode, setMode, isPanning, containerRef, panHandlers } = useZoomPan();
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportRequested, setExportRequested] = useState(false);
  const [isAtsMode, setIsAtsMode] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);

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
    if (localStorage.getItem('isLoggedIn') === 'true') {
      setShowPayment(true);
    } else {
      setShowAuth(true);
    }
  }, []);

  const handleLogin = useCallback(() => {
    setShowAuth(false);
    setShowPayment(true);
  }, []);

  const executeDownload = useCallback(() => {
    setShowPayment(false);
    showStatus('Preparing PDF download…');
    setActiveSection(null);
    setIsExportingPdf(true);
    setExportRequested(true);
  }, [showStatus]);

  useEffect(() => {
    if (!exportRequested || !isExportingPdf) return;

    let cancelled = false;

    (async () => {
      try {
        // Paginate the SAME shared canvas the preview modal uses.
        const shared = document.querySelector('#t3-shared-canvas .canvas-container') as HTMLElement | null;
        if (!shared) throw new Error('Shared canvas not found');

        await waitForLayout(shared);
        if (cancelled) return;

        // This is the exact same function the preview modal calls on the exact
        // same DOM. Preview and PDF share one pagination source of truth.
        const { pageCount, preparedHtml } = preparePagedResume(shared);
        if (cancelled) return;

        const response = await fetch('/api/export', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            preparedHtml,
            pageCount,
            showBranding: designSettings.showBranding,
            format: 'pdf',
          }),
        });

        if (!response.ok) throw new Error('Export API returned ' + response.status);
        if (cancelled) return;

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'resume.pdf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        if (!cancelled) showStatus('✓ Download complete!');
      } catch (err) {
        console.error('[export] Failed:', err);
        if (!cancelled) showStatus('Failed to generate PDF.');
      } finally {
        if (!cancelled) {
          setIsExportingPdf(false);
          setExportRequested(false);
        }
      }
    })();

    return () => { cancelled = true; };
  }, [exportRequested, isExportingPdf, showStatus, designSettings.showBranding]);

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
        <main 
          className="flex-1 overflow-y-auto py-8 px-4 flex flex-col justify-start items-center"
          ref={containerRef as React.RefObject<HTMLDivElement>}
          {...panHandlers}
          style={{ cursor: mode === 'pan' ? (isPanning ? 'grabbing' : 'grab') : 'default' }}
        >
          {/* wrapper exposes the scaled footprint; inner has the true A4 layout */}
          <div style={{ width: A4_W * zoom, transition: isPanning ? 'none' : 'width 0.2s' }}>
            <div
              style={{ width: A4_W, transform: `scale(${zoom})`, transformOrigin: 'top left', transition: isPanning ? 'none' : 'transform 0.2s' }}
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

        <CanvasToolbar zoom={zoom} setZoom={setZoom} mode={mode} setMode={setMode} />

        {/* Right sidebar — outside scroll container, always visible */}
        <RightSidebar
          onPreview={handlePreview}
          onDownload={handleDownload}
          onShare={() => setShowShare(true)}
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
        isAtsMode={isAtsMode}
        designSettings={designSettings}
      />
      
      <AuthModal
        isOpen={showAuth}
        onClose={() => setShowAuth(false)}
        onLogin={handleLogin}
      />
      <PaymentModal 
        isOpen={showPayment} 
        onClose={() => setShowPayment(false)} 
        onSuccess={executeDownload} 
      />
      <ShareModal isOpen={showShare} onClose={() => setShowShare(false)} />
      {showResetModal && (
        <ResetConfirmModal onConfirm={handleReset} onCancel={() => setShowResetModal(false)} />
      )}
      
      {isExportingPdf && (
        <div 
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-y-auto"
          style={{ background: 'rgba(30,27,46,0.94)' }}
        >
          <span className="loader scale-150"></span>
          <p className="mt-8 text-sm font-medium text-[#9B92C9] tracking-widest uppercase animate-pulse">
            Generating PDF...
          </p>
        </div>
      )}

      {/* Persistent hidden canvas — used by the preview modal.
          (PDF export now uses the server-side Playwright API) */}
      <div
        id="t3-shared-canvas"
        aria-hidden
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: A4_W,
          opacity: 0,
          pointerEvents: 'none',
          zIndex: -1,
        }}
      >
        <ResumeCanvas
          data={resumeData}
          sectionOrder={sectionOrder}
          activeSection={null}
          onSectionClick={() => {}}
          onChange={() => {}}
          onSectionsChange={() => {}}
          isAtsMode={isAtsMode}
          isPreviewMode={true}
          designSettings={designSettings}
          hideBranding
        />
      </div>
    </div>
  );
}
