'use client';
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { usePageSync } from './usePageSync';
import PageOverlays from './components/PageOverlays';
import { useHistory } from '../template-3/hooks/useHistory';
import BuilderNavbar from '../template-3/components/ui/BuilderNavbar';
import RightSidebar from '../template-3/components/ui/RightSidebar';
import DesignSidebar from '../template-3/components/ui/DesignSidebar';
import AuthModal from '../template-3/components/modals/AuthModal';
import PaymentModal from '../template-3/components/modals/PaymentModal';
import ShareModal from '../template-3/components/modals/ShareModal';
import CanvasToolbar from '../template-3/components/ui/CanvasToolbar';
import { useZoomPan } from '../template-3/hooks/useZoomPan';
import AddSectionModalT1 from './components/AddSectionModalT1';
import SectionsPanelSidebar from './components/SectionsPanelSidebar';
import PreviewModalT1 from './components/PreviewModalT1';
import RearrangeModalT1 from './components/RearrangeModalT1';
import ResumeCanvasT1 from './components/ResumeCanvasT1';
import ResetConfirmModal from '../template-3/components/modals/ResetConfirmModal';
import SignatureModal from '../components/SignatureModal';

import { T1ResumeData, T1DesignSettings, CustomSection, CustomSectionEntry } from './types';
import { defaultT1Data, defaultT1DesignSettings } from './defaults';
import { DesignSettings } from '../template-3/types';
import { nanoid } from 'nanoid';
import { exportToPdf, generateT1PdfBlob } from './pdfExport';

// ─── Type bridges ─────────────────────────────────────────────────────────────
function t1ToAts(d: T1DesignSettings): DesignSettings {
  return {
    pageMargins: d.pageMargins,
    sectionSpacing: d.sectionSpacing,
    themeColor: d.accentColor,
    fontFamily: d.fontFamily,
    fontSize: d.fontSize,
    lineHeight: d.lineHeight,
    backgroundPattern: d.backgroundPattern,
    showBranding: d.showBranding,
    signatureUrl: d.signatureUrl,
  };
}
function applyAtsPatch(patch: Partial<DesignSettings>, prev: T1DesignSettings): T1DesignSettings {
  return {
    ...prev,
    ...(patch.themeColor !== undefined && { accentColor: patch.themeColor }),
    ...(patch.fontFamily !== undefined && { fontFamily: patch.fontFamily }),
    ...(patch.fontSize !== undefined && { fontSize: patch.fontSize }),
    ...(patch.pageMargins !== undefined && { pageMargins: patch.pageMargins }),
    ...(patch.sectionSpacing !== undefined && { sectionSpacing: patch.sectionSpacing }),
    ...(patch.lineHeight !== undefined && { lineHeight: patch.lineHeight }),
    ...(patch.backgroundPattern !== undefined && { backgroundPattern: patch.backgroundPattern }),
    ...(patch.showBranding !== undefined && { showBranding: patch.showBranding }),
    ...(patch.signatureUrl !== undefined && { signatureUrl: patch.signatureUrl }),
  };
}

// ─── Rearrange section shape ──────────────────────────────────────────────────
function buildRearrangeSections(data: T1ResumeData) {
  const getLabel = (id: string) => data.sectionLabels?.[id]
    ?? data.customSections.find(s => s.id === id)?.label
    ?? (id.charAt(0).toUpperCase() + id.slice(1));

  return {
    sidebar: ['contact', ...data.sidebarSections].map(id => ({ id, label: getLabel(id), locked: id === 'contact' })),
    main: data.mainSections.map(id => ({ id, label: getLabel(id), locked: false }))
  };
}

// -----------------------------------------------------------------------------
// Default entries for every "Add a new section" card in AddSectionModalT1
// Each card click creates a CustomSection with these starter entries, so the
// section is visible + editable on the canvas immediately.
// -----------------------------------------------------------------------------
type EntryTemplate = Omit<CustomSectionEntry, 'id'>;

const SECTION_PRESETS: Record<string, EntryTemplate[]> = {
  custom: [{
    title: 'Custom Title',
    datePeriod: 'Date',
    bullets: [],
  }],

  projects: [{
    title: 'Tesla Model S for Kids',
    bullets: [
      'Designed a battery management system.',
      'Improved efficiency by 20%.',
    ],
  }],

  strengths: [
    { title: 'Go-getter', bullets: ['Always looking for new challenges.'] },
  ],

  volunteering: [{
    title: 'Executive Member | AIESEC',
    subtitle: 'New York',
    datePeriod: '2020 - 2021',
    bullets: ['Organized local community events.'],
  }],

  additionalExperience: [{
    title: 'Freelance Web Developer',
    subtitle: 'Remote',
    datePeriod: '2018 - 2020',
    bullets: [
      'Built responsive websites for clients.',
      'Maintained server infrastructure.',
    ],
  }],

  industryExpertise: [
    { title: 'Leadership', bullets: ['85'] },
  ],

  myTime: [
    { title: 'Designing', bullets: ['40'] },
    { title: 'Drawing', bullets: ['25'] },
    { title: 'Coding', bullets: ['35'] },
    { title: 'Reading', bullets: ['20'] },
    { title: 'Painting', bullets: ['25'] },
    { title: 'Listening', bullets: ['50'] },
  ],

  awards: [{
    title: "Dean's List",
    subtitle: 'Cornell School of Engineering',
    bullets: [],
  }],

  findMeOnline: [
    { title: 'Facebook', subtitle: 'username', bullets: [] },
  ],

  certifications: [
    { title: 'Google Analytics', subtitle: 'Google', bullets: ['Individual Qualification'] },
  ],

  references: [{
    title: 'Thomas Brown',
    subtitle: 't.brown@example.com',
    bullets: ['+1 234 567 890'],
  }],

  publications: [{
    title: 'Dublin 101',
    subtitle: 'Dublin Globe',
    datePeriod: '2022',
    bullets: ['An overview of living in Dublin.'],
  }],

  books: [
    { title: 'Book Title', subtitle: 'Author Name', bullets: [] },
  ],

  additionalSkills: [{
    title: 'Frontend',
    subtitle: 'React, Next.js, Tailwind CSS',
    bullets: [],
  }],

  languages: [
    { title: 'English', subtitle: 'Proficient', bullets: ['Native or bilingual proficiency'] },
    { title: 'Spanish', subtitle: 'Advanced', bullets: ['Professional working proficiency'] },
  ],

  interests: [
    { title: 'TEDxBoston', bullets: ['Organizer and speaker curator'] },
  ],

  myLifePhilosophy: [
    { title: 'Life Philosophy', bullets: ['"The only way to do great work is to love what you do." — Steve Jobs'] },
  ],

  additionalPublications: [{
    title: 'Dublin 101',
    subtitle: 'Dublin Globe',
    datePeriod: '2022',
    bullets: ['An overview of living in Dublin.'],
  }],

  signature: [{ title: 'Your Signature', bullets: [] }],
};
export default function Template1BuilderPage() {
  const [appState, setAppState, history] = useHistory({
    data: defaultT1Data,
    design: defaultT1DesignSettings,
  });
  const { data, design } = appState;
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let savedData = defaultT1Data;
    let savedDesign = defaultT1DesignSettings;

    const sd = localStorage.getItem('t1-resume-data');
    if (sd) {
      try {
        savedData = JSON.parse(sd);
      } catch (e) { }
    }

    const sds = localStorage.getItem('t1-design-settings');
    if (sds) {
      try {
        savedDesign = JSON.parse(sds);
      } catch (e) { }
    }

    history.reset({ data: savedData, design: savedDesign });

    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 0);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('t1-resume-data', JSON.stringify(data));
      localStorage.setItem('active_builder_slug', 'template-1');
    }
  }, [data, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('t1-design-settings', JSON.stringify(design));
    }
  }, [design, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    document.fonts.ready.then(() => {
      window.dispatchEvent(new Event('resize'));
    });
  }, [isLoaded]);
  const [status, setStatus] = useState<string | null>(null);
  const handleReset = useCallback(() => {
    localStorage.removeItem('t1-resume-data');
    localStorage.removeItem('t1-design-settings');
    history.reset({ data: defaultT1Data, design: defaultT1DesignSettings });
    setStatus('Resume reset to default');
  }, [history]);
  const [showDesign, setShowDesign] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const { zoom, setZoom, mode, setMode, isPanning, containerRef, panHandlers } = useZoomPan();
  const [showRearrange, setShowRearrange] = useState(false);
  const [showAddSection, setShowAddSection] = useState(false);
  const [insertAfterIdx, setInsertAfterIdx] = useState<number | null>(null);
  const [addSectionTarget, setAddSectionTarget] = useState<'main' | 'sidebar'>('main');
  const [newAddedSectionId, setNewAddedSectionId] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const [showResetModal, setShowResetModal] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  // const [pendingSignatureType, setPendingSignatureType] = useState<string | null>(null);
  const [signaturePageCount, setSignaturePageCount] = useState(1);
  const [isDragActive, setIsDragActive] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);
  const layout = usePageSync(editorRef, sourceRef, data, design);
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
    if (!status) return;
    const t = setTimeout(() => setStatus(null), 2400);

    return () => clearTimeout(t);
  }, [status]);

  // const showMsg = useCallback((msg: string) => setStatus(msg), []);
  const showMsg = useCallback((msg: string) => setStatus(msg), [setStatus]);

  const handleAddFromModal = useCallback((
    type: string,
    title: string,
    targetOverride?: 'main' | 'sidebar',
    afterIdxOverride?: number | null
  ) => {
    const effectiveTarget = targetOverride ?? addSectionTarget;
    const effectiveAfterIdx = afterIdxOverride !== undefined ? afterIdxOverride : insertAfterIdx;

    if (type === 'signature') {
      setShowAddSection(false);
      // setPendingSignatureType(type);

      // Calculate real page count based on canvas height
      const canvas = document.querySelector('.t1-canvas-container') as HTMLElement | null;
      if (canvas) {
        const h = canvas.scrollHeight || canvas.offsetHeight;
        setSignaturePageCount(Math.max(1, Math.ceil((h - 40) / 1122.5))); // 1122.5 is A4 height in pixels
      } else {
        setSignaturePageCount(1);
      }

      setShowSignatureModal(true);
      return;
    }

    // The 'custom' type has no subtype, but for every other card we keep the
    // subtype in the id so the renderers can special-case things like signature.
    const id = `custom-${type}-${nanoid(5)}`;
    const preset = SECTION_PRESETS[type] ?? SECTION_PRESETS.custom;

    setAppState(prevAppState => {
      const prev = prevAppState.data;
      const updates: Partial<T1ResumeData> = {
        sectionLabels: { ...prev.sectionLabels, [id]: title },
      };

      if (effectiveTarget === 'main') {
        const next = [...prev.mainSections];
        const insertAt = effectiveAfterIdx !== null ? effectiveAfterIdx + 1 : next.length;
        next.splice(insertAt, 0, id);
        updates.mainSections = next;
      } else {
        const next = [...(prev.sidebarSections || [])];
        const insertAt = effectiveAfterIdx !== null ? effectiveAfterIdx + 1 : next.length;
        next.splice(insertAt, 0, id);
        updates.sidebarSections = next;
      }

      const newSection: CustomSection = {
        id,
        label: title,
        entries: preset.map(e => ({ ...e, id: nanoid() })),
      };
      updates.customSections = [...prev.customSections, newSection];
      setNewAddedSectionId(id);
      return { ...prevAppState, data: { ...prev, ...updates } as T1ResumeData };
    });

    setShowAddSection(false);
    setInsertAfterIdx(null);
  }, [insertAfterIdx, addSectionTarget, setAppState]);

  const handleDropSection = useCallback((
    payload: { type: string; label: string },
    target: 'main' | 'sidebar',
    afterIdx?: number | null
  ) => {
    setIsDragActive(false);
    handleAddFromModal(payload.type, payload.label, target, afterIdx);
    showMsg(`✓ Added "${payload.label}" to ${target === 'main' ? 'Main' : 'Sidebar'} column`);
  }, [handleAddFromModal, showMsg]);

  const handleOpenAddSection = useCallback((afterIdx: number, target: 'main' | 'sidebar' = 'main') => {
    setInsertAfterIdx(afterIdx);
    setAddSectionTarget(target);
    setIsSidebarCollapsed(false);
    showMsg(`Targeting ${target === 'main' ? 'Main' : 'Sidebar'} column — click + Add or drag a card`);
  }, [showMsg]);

  // ─── PDF export ───────────────────────────────────────────────────────────
  const handleDownload = useCallback(async () => {
    setShowAuth(false);
    setShowPayment(false);
    setIsExporting(true);

    // Wait for fonts, then two animation frames for layout to settle
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // Extra safety margin
    await new Promise((r) => setTimeout(r, 300));

    try {
      const el = document.querySelector('#t1-export-source .t1-canvas-container') as HTMLElement;
      if (!el) throw new Error('Export canvas not found');
      await exportToPdf(el, 'Resume_Executive_Pro.pdf', undefined, design.showBranding);
      showMsg('✓ Download complete!');
    } catch (e) {
      console.error('[export] Failed:', e);
      showMsg('Failed to generate PDF.');
    } finally {
      setIsExporting(false);
    }
  }, [showMsg, design.showBranding]);



  const preparePdf = useCallback(async (): Promise<Blob | null> => {
    try {
      await document.fonts.ready;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await new Promise((r) => setTimeout(r, 150));
      const el = (document.querySelector('#t1-export-source .t1-canvas-container') ||
        document.querySelector('.t1-canvas-container')) as HTMLElement;
      if (!el) return null;
      return await generateT1PdfBlob(el, design.showBranding);
    } catch (e) {
      console.warn('preparePdf T1 failed', e);
      return null;
    }
  }, [design.showBranding]);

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

      const timer = setTimeout(() => {
        void handleDownload();
      }, 0);

      return () => clearTimeout(timer);
    }
  }, [isLoaded, handleDownload]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#F5F5F5]">
      {/* ── Same navbar as ATS ── */}
      <BuilderNavbar
        onReset={() => setShowResetModal(true)}
        onRearrange={() => setShowRearrange(true)}
        onDesign={() => setShowDesign(v => !v)}
        onUndo={history.undo}
        onRedo={history.redo}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
      />

      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* ── Same DesignSidebar as ATS ── */}
        <DesignSidebar
          isOpen={showDesign}
          onClose={() => setShowDesign(false)}
          settings={t1ToAts(design)}
          onChange={patch => setAppState(prev => ({ ...prev, design: applyAtsPatch(patch, prev.design) }))}
        />



        {/* ── Left Custom Section Sidebar (Always available on the left) ── */}
        <SectionsPanelSidebar
          accentColor={design.accentColor}
          usedSectionLabels={[
            ...data.mainSections.map(id => data.sectionLabels?.[id] || id),
            ...(data.sidebarSections || []).map(id => data.sectionLabels?.[id] || id),
          ]}
          onAdd={(type, title) => handleAddFromModal(type, title)}
          onDragStateChange={setIsDragActive}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(v => !v)}
          targetInfo={
            insertAfterIdx !== null ? {
              column: addSectionTarget,
              sectionLabel: addSectionTarget === 'main'
                ? (data.mainSections[insertAfterIdx] ? (data.sectionLabels?.[data.mainSections[insertAfterIdx]] || data.mainSections[insertAfterIdx]) : undefined)
                : (data.sidebarSections?.[insertAfterIdx] ? (data.sectionLabels?.[data.sidebarSections[insertAfterIdx]] || data.sidebarSections[insertAfterIdx]) : undefined),
            } : null
          }
          onClearTarget={() => setInsertAfterIdx(null)}
        />

        {/* ── Scrollable canvas area — shifted right to use empty space ── */}
        <main
          className="flex-1 overflow-y-auto py-8 px-6 sm:px-10 flex flex-col items-center"
          ref={containerRef as React.RefObject<HTMLDivElement>}
          {...panHandlers}
          style={{ cursor: mode === 'pan' ? (isPanning ? 'grabbing' : 'grab') : 'default' }}
        >
          <div
            className={`t1-canvas-wrapper w-full max-w-[794px] overflow-visible ${isExporting ? 'pointer-events-none' : ''}`}
            style={{ transform: `scale(${zoom})`, transformOrigin: 'top center', transition: isPanning ? 'none' : 'transform 0.2s' }}
          >
            <div ref={editorRef} className="relative w-[794px]">
              <ResumeCanvasT1
                data={data}
                onChange={(d) => setAppState(prev => ({ ...prev, data: d }))}
                designSettings={design}
                isPreviewMode={false}
                onOpenAddSection={handleOpenAddSection}
                newAddedSectionId={newAddedSectionId}
                isDragActive={isDragActive}
                onDropSection={handleDropSection}
              />
              <PageOverlays pageCount={layout?.pageCount ?? 1} showBranding={design.showBranding} />
            </div>
          </div>
          {/* Footer lives inside the scroll area so it doesn't take viewport height */}
          <footer className="w-full border-t border-gray-200 bg-white/80 py-3 px-6 text-center text-[12px] text-gray-400 mt-8">
            Resumes recruiters love
          </footer>
        </main>

        <CanvasToolbar zoom={zoom} setZoom={setZoom} mode={mode} setMode={setMode} />

        {/* ── Right sidebar — never in the scroll container, always visible ── */}
        <RightSidebar
          onPreview={() => setShowPreview(true)}
          onDownload={() => {
            const isAuthed = typeof window !== 'undefined' && Boolean(localStorage.getItem('access_token') || localStorage.getItem('isLoggedIn') === 'true');
            if (isAuthed) setShowPayment(true);
            else setShowAuth(true);
          }}
          onShare={() => setShowShare(true)}
          onPremium={() => showMsg('Premium features coming in the next release.')}
        />
      </div>


      {/* ── Status toast (same pill style) ── */}
      {status && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-brand-green/15 bg-white/95 px-5 py-2 text-[12px] font-medium text-brand-charcoal shadow-lg backdrop-blur-sm whitespace-nowrap">
          {status}
        </div>
      )}

      {isExporting && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center"
          style={{ background: 'rgba(30,27,46,0.94)' }}
        >
          <span className="loader scale-150"></span>
        </div>
      )}

      {/* ── Modals ── */}
      <PreviewModalT1 isOpen={showPreview} onClose={() => setShowPreview(false)} data={data} designSettings={design} />

      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} onLogin={() => { setShowAuth(false); setShowPayment(true); }} />
      <PaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} onSuccess={handleDownload} builderSlug="template-1" onPreparePdf={preparePdf} />
      <ShareModal isOpen={showShare} onClose={() => setShowShare(false)} />

      <div style={{ position: 'fixed', top: -99999, left: -99999, width: 794, pointerEvents: 'none', zIndex: -1 }}>
        <div id="t1-export-source" ref={sourceRef}>
          <ResumeCanvasT1 data={data} onChange={() => { }} designSettings={design} isPreviewMode={true} />
        </div>
      </div>

      {showRearrange && (
        <RearrangeModalT1
          sections={buildRearrangeSections(data)}
          onReorder={(sidebar, main) => setAppState(prev => ({
            ...prev,
            data: {
              ...prev.data,
              sidebarSections: sidebar.filter(s => s.id !== 'contact').map(s => s.id),
              mainSections: main.map(s => s.id)
            }
          }))}
          onClose={() => setShowRearrange(false)}
        />
      )}

      <AddSectionModalT1
        isOpen={showAddSection}
        onClose={() => setShowAddSection(false)}
        onAdd={handleAddFromModal}
        usedSectionLabels={[
          ...data.mainSections.map(id => data.sectionLabels?.[id] || id),
          ...(data.sidebarSections || []).map(id => data.sectionLabels?.[id] || id),
        ]}
        accentColor={design.accentColor}
      />
      {showResetModal && (
        <ResetConfirmModal onConfirm={handleReset} onCancel={() => setShowResetModal(false)} />
      )}

      {showSignatureModal && (
        <SignatureModal
          isOpen={showSignatureModal}
          pageCount={signaturePageCount}
          resumePreview={
            <ResumeCanvasT1
              data={data}
              onChange={() => { }}
              designSettings={design}
              isPreviewMode={true}
            />
          }
          onClose={() => {
            setShowSignatureModal(false);
            // setPendingSignatureType(null);
          }}
          onSave={(sigData) => {
            // Save signature data
            const id = `custom-signature-${nanoid(5)}`;
            const title = sigData.type === 'text' ? sigData.content : 'Your Signature';

            setAppState(prevAppState => {
              const prev = prevAppState.data;
              const updates: Partial<T1ResumeData> = {
                sectionLabels: { ...prev.sectionLabels, [id]: 'Signature' },
              };

              if (addSectionTarget === 'main') {
                const next = [...prev.mainSections];
                const insertAt = insertAfterIdx !== null ? insertAfterIdx + 1 : next.length;
                next.splice(insertAt, 0, id);
                updates.mainSections = next;
              } else {
                const next = [...(prev.sidebarSections || [])];
                const insertAt = insertAfterIdx !== null ? insertAfterIdx + 1 : next.length;
                next.splice(insertAt, 0, id);
                updates.sidebarSections = next;
              }

              const newSection: CustomSection = {
                id,
                label: 'Signature',
                entries: [{
                  id: nanoid(),
                  title: title,
                  subtitle: sigData.type === 'text' ? sigData.font : '',
                  bullets: sigData.type === 'image' ? [sigData.content] : [],
                  datePeriod: JSON.stringify({ page: sigData.page, pos: sigData.pos })
                }],
              };

              updates.customSections = [
                ...prev.customSections,
                newSection,
              ];

              setNewAddedSectionId(id);
              return { ...prevAppState, data: { ...prev, ...updates } };
            });
          }}
        />
      )}
    </div>
  );
}