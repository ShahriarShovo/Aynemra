'use client';
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useHistory } from './hooks/useHistory';
import BuilderNavbar from './components/ui/BuilderNavbar';
import ResumeCanvas, { DEFAULT_SECTION_LABELS } from './components/ResumeCanvas';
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
import { ResumeData, Section, DesignSettings } from './types';
import { defaultResumeData, defaultSections } from './defaults';
import { A4_W } from './a4';
import { waitForLayout } from './waitForLayout';
import { preparePagedResume } from './preparePagedResume';
import { T3_PAGE, T3_BRANDING } from './paginate';
import { usePageSync, PageOverlays } from '../shared/paging';
import SectionsPanelSidebar from '../template-1/components/SectionsPanelSidebar';
import { nanoid } from 'nanoid';
import { ensureValidAccessToken } from '@/lib/apiClient';
import { getActiveExportTransaction } from '@/lib/paymentClient';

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

  // Editor ও preview canvas একই heading label ব্যবহার করে
  const [sectionLabels, setSectionLabels] = useState<Record<string, string>>(DEFAULT_SECTION_LABELS);
  // Editor canvas-এর page break (preview canvas থেকে কপি হয়)
  const editorRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);
  const layout = usePageSync(editorRef, sourceRef, T3_PAGE, resumeData, designSettings, sections, sectionLabels);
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
  const [isDragActive, setIsDragActive] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  useEffect(() => {
    const onDragStart = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes('application/x-t1-section')) {
        setIsDragActive(true);
      }
    };
    const onDragEnd = () => setIsDragActive(false);
    window.addEventListener('dragstart', onDragStart);
    window.addEventListener('dragend', onDragEnd);
    window.addEventListener('drop', onDragEnd);
    return () => {
      window.removeEventListener('dragstart', onDragStart);
      window.removeEventListener('dragend', onDragEnd);
      window.removeEventListener('drop', onDragEnd);
    };
  }, []);

  useEffect(() => {
    let savedData = defaultResumeData;
    let savedSections = defaultSections;
    let savedDesign = defaultDesignSettings;

    try {
      const d = localStorage.getItem('t3-resume-data');
      if (d) savedData = JSON.parse(d);

      const s = localStorage.getItem('t3-sections');
      if (s) savedSections = JSON.parse(s);

      const ds = localStorage.getItem('t3-design-settings');
      if (ds) savedDesign = JSON.parse(ds);

      const l = localStorage.getItem('t3-section-labels');
      if (l) setSectionLabels({ ...DEFAULT_SECTION_LABELS, ...JSON.parse(l) });
    } catch {
      // ignore malformed stored data and keep defaults
    }

    history.reset({
      resumeData: savedData,
      sections: savedSections,
      designSettings: savedDesign,
    });

    const timer = window.setTimeout(() => setIsLoaded(true), 0);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('t3-resume-data', JSON.stringify(resumeData));
      localStorage.setItem('t3-sections', JSON.stringify(sections));
      localStorage.setItem('t3-design-settings', JSON.stringify(designSettings));
      localStorage.setItem('t3-section-labels', JSON.stringify(sectionLabels));
      localStorage.setItem('active_builder_slug', 'template-3');
    }
  }, [resumeData, sections, designSettings, sectionLabels, isLoaded]);

  const handleReset = useCallback(() => {
    localStorage.removeItem('t3-resume-data');
    localStorage.removeItem('t3-sections');
    localStorage.removeItem('t3-design-settings');
    localStorage.removeItem('t3-section-labels');
    setSectionLabels(DEFAULT_SECTION_LABELS);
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
      const customLabels = new Map((prev.resumeData.customSections || []).map(section => [section.id, section.label]));
      const map = new Map(prev.sections.map(section => [section.id, section]));

      return {
        ...prev,
        sections: newOrder.map(id => {
          const existing = map.get(id);
          if (existing) return existing;
          return { id, label: customLabels.get(id) || id };
        }),
      };
    });
  }, [setAppState]);

  const handleDesign = useCallback(() => {
    const nextState = !showDesignSidebar;
    setShowDesignSidebar(nextState);
    if (nextState) {
      setIsAtsMode(false);
      showStatus('Design mode enabled.');
    }
  }, [showDesignSidebar, showStatus]);

  const preparePdf = useCallback(async (): Promise<Blob> => {
    try {
      await document.fonts.ready;

      const shared = document.querySelector(
        '#t3-shared-canvas .canvas-container'
      ) as HTMLElement | null;

      if (!shared) {
        throw new Error(
          'Template 3 export canvas not found: #t3-shared-canvas .canvas-container'
        );
      }

      await waitForLayout(shared);

      const { pageCount, preparedHtml } = preparePagedResume(shared);

      if (!preparedHtml || pageCount < 1) {
        throw new Error('Template 3 pagination produced empty HTML.');
      }

      const token = await ensureValidAccessToken();
      const tx = getActiveExportTransaction();

      const response = await fetch('/api/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          preparedHtml,
          pageCount,
          showBranding: false,
          format: 'pdf',
          ...(tx?.cvDocumentId ? { cv_document_id: tx.cvDocumentId } : {}),
          ...(tx?.gatewayTxnId ? { transaction_id: tx.gatewayTxnId } : {}),
        }),
      });

      if (!response.ok) {
        const errorBody = await response.text();

        throw new Error(
          `PDF API failed (${response.status}): ${errorBody.slice(0, 500)}`
        );
      }

      const blob = await response.blob();

      if (!blob.size) {
        throw new Error('PDF API returned an empty Blob.');
      }

      console.log('[Template 3] PDF generated successfully:', {
        size: blob.size,
        type: blob.type,
        pages: pageCount,
      });

      return blob;

    } catch (error) {
      console.error('[Template 3] PDF preparation failed:', error);
      throw error;
    }
  }, []);

  const handlePreview = useCallback(() => {
    setActiveSection(null);
    setShowPreview(true);
  }, []);

  const handleDownload = useCallback(() => {
    const isAuthed = typeof window !== 'undefined' && Boolean(localStorage.getItem('access_token') || localStorage.getItem('isLoggedIn') === 'true');
    if (isAuthed) {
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
    setActiveSection(null);
    setIsExportingPdf(true);
    setExportRequested(true);
  }, []);

  useEffect(() => {
    if (!isLoaded || typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);

    if (params.get('auto_download') === '1') {
      params.delete('auto_download');

      const clean = params.toString();

      window.history.replaceState(
        {},
        '',
        `${window.location.pathname}${clean ? `?${clean}` : ''}`
      );

      window.setTimeout(() => {
        executeDownload();
      }, 0);
    }
  }, [isLoaded, executeDownload]);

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

        const token = await ensureValidAccessToken();
        const tx = getActiveExportTransaction();

        const response = await fetch('/api/export', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            preparedHtml,
            pageCount,
            showBranding: designSettings.showBranding,
            format: 'pdf',
            ...(tx?.cvDocumentId ? { cv_document_id: tx.cvDocumentId } : {}),
            ...(tx?.gatewayTxnId ? { transaction_id: tx.gatewayTxnId } : {}),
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
        // Revoke the URL after the browser has had time to process the download.
        window.setTimeout(() => {
          URL.revokeObjectURL(url);
        }, 30000);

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

  const handlePremium = useCallback(() => {
    showStatus('Premium upgrades are available in the next release.');
  }, [showStatus]);

  const handleAddFromModal = useCallback((type: string, title: string, afterIdx?: number | null) => {
    let id = type;
    if (type === 'certifications') id = 'certification';

    const currentOrder = sections.map(s => s.id);
    const shouldSkipDuplicate = type !== 'custom' && currentOrder.includes(id);
    if (shouldSkipDuplicate) {
      return false;
    }

    const customId = type === 'custom' ? `custom-${nanoid(6)}` : null;
    const generatedId = customId ?? id;

    setAppState(prev => {
      const currentOrder = prev.sections.map(s => s.id);
      const nextId = type === 'custom' ? customId ?? `custom-${nanoid(6)}` : currentOrder.includes(id) ? `custom-${nanoid(6)}` : id;
      const insertAt = afterIdx !== null && afterIdx !== undefined ? afterIdx + 1 : currentOrder.length;
      const nextOrder = [...currentOrder];
      nextOrder.splice(insertAt, 0, nextId);

      const updatedData: ResumeData = { ...prev.resumeData };
      if (type === 'languages' && (!updatedData.languages || updatedData.languages.length === 0)) {
        updatedData.languages = [{ id: nanoid(), name: '', level: 5, label: 'Proficient' }];
      } else if (type === 'strengths' && (!updatedData.strengths || updatedData.strengths.length === 0)) {
        updatedData.strengths = [{ id: nanoid(), label: '', description: '' }];
      } else if (type === 'industryExpertise' && (!updatedData.industryExpertise || updatedData.industryExpertise.length === 0)) {
        updatedData.industryExpertise = [{ id: nanoid(), label: '', level: 0.5 }];
      } else if (type === 'volunteering' && (!updatedData.volunteering || updatedData.volunteering.length === 0)) {
        updatedData.volunteering = [{ id: nanoid(), organization: '', title: '', datePeriod: '', description: '' }];
      } else if (type === 'interests' && (!updatedData.interests || updatedData.interests.length === 0)) {
        updatedData.interests = [{ id: nanoid(), icon: '♥', text: '' }];
      } else if (type === 'myTime' && (!updatedData.myTime || updatedData.myTime.length === 0)) {
        updatedData.myTime = Array.from({ length: 6 }).map(() => ({ id: nanoid(), label: '' }));
      } else if (type === 'findMeOnline' && (!updatedData.socialNetworks || updatedData.socialNetworks.length === 0)) {
        updatedData.socialNetworks = [{ id: nanoid(), networkId: 'linkedin', name: 'LinkedIn', username: '' }];
      } else if (type === 'awards' && (!updatedData.awards || updatedData.awards.length === 0)) {
        updatedData.awards = [{ id: nanoid(), title: '', issuer: '', date: '' }];
      } else if (type === 'references' && (!updatedData.references || updatedData.references.length === 0)) {
        updatedData.references = [{ id: nanoid(), name: '', company: '', phone: '', email: '' }];
        updatedData.referencesSettings = { showContact: true };
      } else if (type === 'myLifePhilosophy' && (!updatedData.myLifePhilosophy || updatedData.myLifePhilosophy.length === 0)) {
        updatedData.myLifePhilosophy = [{ id: nanoid(), quote: '', author: '' }];
      } else if (type === 'publications' && (!updatedData.publications || updatedData.publications.length === 0)) {
        updatedData.publications = [{ id: nanoid(), company: '', url: '', datePeriod: '', articleName: '', authors: '', description: '' }];
      } else if (type === 'books' && (!updatedData.books || updatedData.books.length === 0)) {
        updatedData.books = [{ id: nanoid(), title: '', author: '' }];
      } else if (type === 'additionalExperience' && (!updatedData.additionalExperience || updatedData.additionalExperience.length === 0)) {
        updatedData.additionalExperience = [{ id: nanoid(), company: '', title: '', location: '', datePeriod: '', bullets: [''] }];
      } else if (type === 'additionalSkills' && (!updatedData.additionalSkills || updatedData.additionalSkills.length === 0)) {
        updatedData.additionalSkills = [{ id: nanoid(), label: '', skills: [] }];
      } else if ((type === 'certification' || type === 'certifications') && (!updatedData.certification || updatedData.certification.length === 0)) {
        updatedData.certification = [{ id: nanoid(), courseTitle: 'Google Analytics Individual Qualification', institution: 'Google' }];
      } else if (type === 'projects' && (!updatedData.projects || updatedData.projects.length === 0)) {
        updatedData.projects = [{ id: nanoid(), name: 'Tesla Model S for Kids', location: 'Remote', datePeriod: '2021 - 2022', outcome: 'Designed battery management system and improved efficiency by 20%.' }];
      } else if (type === 'additionalPublications') {
        const pubEntry = { id: nanoid(), company: 'Dublin Globe', url: 'www.dublinglobe.com/101', datePeriod: '2022', articleName: 'Dublin 101', authors: '', description: 'An intro to the startup ecosystem of Dublin.' };
        updatedData.publications = [...(updatedData.publications || []), pubEntry];
      } else if (type === 'signature' && (!updatedData.signature || updatedData.signature.length === 0)) {
        updatedData.signature = [{
          id: nanoid(), imageUrl: null, fullName: updatedData.header?.name || '',
          showDate: true, dateText: new Date().toLocaleDateString(),
        }];
      }

      if (type === 'custom') {
        const customTitle = title.trim() || 'Custom Section';
        const customDataId = nextId;
        updatedData.customSections = [
          ...(updatedData.customSections || []),
          {
            id: customDataId,
            label: customTitle,
            fields: { title: true, description: true, date: true, icon: false },
            entries: [{
              id: nanoid(),
              title: customTitle,
              datePeriod: 'Date',
              bullets: ['Description'],
            }],
          }
        ];
      }

      const nextSections: Section[] = nextOrder.map(sid => {
        const existing = prev.sections.find(s => s.id === sid);
        if (existing) return existing;
        const customLabel = updatedData.customSections?.find(s => s.id === sid)?.label;
        return { id: sid, label: customLabel || title || sid };
      });

      return {
        ...prev,
        resumeData: updatedData,
        sections: nextSections,
      };
    });

    setActiveSection(generatedId);
    return true;
  }, [sections, setAppState]);

  const handleDropSection = useCallback((
    payload: { type: string; label: string },
    afterIdx?: number | null
  ) => {
    setIsDragActive(false);
    const didInsert = handleAddFromModal(payload.type, payload.label, afterIdx);
    if (didInsert) {
      showStatus(`✓ Added "${payload.label}" section`);
    }
  }, [handleAddFromModal, showStatus]);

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

        {/* ── Left Custom Section Sidebar ── */}
        <SectionsPanelSidebar
          accentColor={designSettings.themeColor}
          usedSectionLabels={sections.map(s => s.label || s.id)}
          onAdd={(type, title) => handleAddFromModal(type, title)}
          onDragStateChange={setIsDragActive}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(v => !v)}
        />

        {/* Scrollable canvas area — shifted right to use empty space */}
        <main
          className="flex-1 overflow-y-auto py-8 px-6 sm:px-10 flex flex-col justify-start items-center"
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
              <div
                ref={editorRef}
                className={`resume-canvas-wrapper relative w-full flex justify-center ${isExportingPdf ? 'exporting-pdf' : ''}`}
              >
                <ResumeCanvas
                  data={resumeData}
                  sectionOrder={sectionOrder}
                  activeSection={activeSection}
                  onSectionClick={handleSectionClick}
                  onChange={handleChangeData}
                  onSectionsChange={handleSectionsChange}
                  isAtsMode={isAtsMode}
                  designSettings={designSettings}
                  isDragActive={isDragActive}
                  onDropSection={handleDropSection}
                  labels={sectionLabels}
                  onLabelsChange={setSectionLabels}
                />
                <PageOverlays layout={layout} config={T3_PAGE} branding={designSettings.showBranding ? T3_BRANDING : null} />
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
        builderSlug="template-3"
        onPreparePdf={preparePdf}
      />
      <ShareModal isOpen={showShare} onClose={() => setShowShare(false)} />
      {showResetModal && (
        <ResetConfirmModal onConfirm={handleReset} onCancel={() => setShowResetModal(false)} />
      )}

      {isExportingPdf && (
        <div
          className="fixed inset-0 z-100 flex flex-col items-center justify-center overflow-y-auto"
          style={{ background: 'rgba(30,27,46,0.94)' }}
        >
          <span className="loader scale-150"></span>
        </div>
      )}

      {/* Persistent hidden canvas — used by the preview modal.
          (PDF export now uses the server-side Playwright API) */}
      <div
        id="t3-shared-canvas"
        ref={sourceRef}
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
          onSectionClick={() => { }}
          onChange={() => { }}
          onSectionsChange={() => { }}
          isAtsMode={isAtsMode}
          isPreviewMode={true}
          designSettings={designSettings}
          labels={sectionLabels}
        />
      </div>
    </div>
  );
}
