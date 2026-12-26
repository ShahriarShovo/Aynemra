'use client';
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { useHistory } from '../template-3/hooks/useHistory';
import { useRouter } from 'next/navigation';
import BuilderNavbar from '../template-3/components/ui/BuilderNavbar';
import DesignSidebar from '../template-3/components/ui/DesignSidebar';
import RightSidebar from '../template-3/components/ui/RightSidebar';
import AuthModal from '../template-3/components/modals/AuthModal';
import PaymentModal from '../template-3/components/modals/PaymentModal';
import ShareModal from '../template-3/components/modals/ShareModal';
import CanvasToolbar from '../template-3/components/ui/CanvasToolbar';
import { useZoomPan } from '../template-3/hooks/useZoomPan';
import ResumeCanvasT2 from './components/ResumeCanvasT2';
import PreviewModalT2 from './components/PreviewModalT2';
import RearrangeModalT2 from './components/RearrangeModalT2';
import ResetConfirmModal from '../template-3/components/modals/ResetConfirmModal';
import AddSectionModalT2 from './components/AddSectionModalT2';
import SectionsPanelSidebar from '../template-1/components/SectionsPanelSidebar';
import { nanoid } from 'nanoid';
import { T2ResumeData, T2DesignSettings } from './types';
import { defaultT2Data, defaultT2DesignSettings } from './defaults';
import { DesignSettings, CustomSectionFields } from '../template-3/types';
import { exportResumePDF, generateT2PdfBlob } from './components/pdfExport';
import { A4_W } from './a4';
import { usePageSync, PageOverlays } from '../shared/paging';
import { T2_PAGE, T2_BRANDING } from './paginate';

// ─── Type bridge between T2 and shared DesignSidebar ──────────────────────────
function t2ToAts(d: T2DesignSettings): DesignSettings {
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
function applyAtsPatch(patch: Partial<DesignSettings>, prev: T2DesignSettings): T2DesignSettings {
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

// ─── Build rearrange sections ─────────────────────────────────────────────────
function buildRearrangeSections(data: T2ResumeData) {
  return data.sectionOrder.map(id => ({
    id,
    label: data.sectionLabels?.[id] ?? id,
    locked: false,
  }));
}

type EntryTemplate = Omit<import('./types').T2CustomSectionEntry, 'id'>;

const PRESETS: Record<string, EntryTemplate[]> = {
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
    bullets: ['An intro to the startup ecosystem of Dublin.'],
  }],

  signature: [{ title: 'Your Signature', bullets: [] }],
};

// ─── Page Component ───────────────────────────────────────────────────────────
export default function Template7BuilderPage() {
  const router = useRouter();
  const [appState, setAppState, history] = useHistory({
    data: defaultT2Data,
    design: defaultT2DesignSettings,
  });
  const { data, design } = appState;

  // Editor canvas-এর page break (preview canvas থেকে কপি হয়)
  const editorRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);
  const layout = usePageSync(editorRef, sourceRef, T2_PAGE, data, design);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let savedData = defaultT2Data;
    let savedDesign = defaultT2DesignSettings;

    const sd = localStorage.getItem('t2-resume-data');
    if (sd) { try { savedData = JSON.parse(sd); } catch (e) { } }

    const sds = localStorage.getItem('t2-design-settings');
    if (sds) { try { savedDesign = JSON.parse(sds); } catch (e) { } }

    history.reset({ data: savedData, design: savedDesign });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('t2-resume-data', JSON.stringify(data));
      localStorage.setItem('active_builder_slug', 'template-2');
    }
  }, [data, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('t2-design-settings', JSON.stringify(design));
    }
  }, [design, isLoaded]);

  const [showDesign, setShowDesign] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const { zoom, setZoom, mode, setMode, isPanning, containerRef, panHandlers } = useZoomPan();
  const [showRearrange, setShowRearrange] = useState(false);
  const [showAddSection, setShowAddSection] = useState(false);
  const [insertAfterIdx, setInsertAfterIdx] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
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

  const handleReset = useCallback(() => {
    localStorage.removeItem('t2-resume-data');
    localStorage.removeItem('t2-design-settings');
    history.reset({ data: defaultT2Data, design: defaultT2DesignSettings });
    setStatus('Resume reset to default');
  }, [history]);

  useEffect(() => {
    if (!status) return;
    const t = setTimeout(() => setStatus(null), 2400);
    return () => clearTimeout(t);
  }, [status]);

  const showMsg = useCallback((msg: string) => setStatus(msg), [setStatus]);

  // ─── PDF Export ─────────────────────────────────────────────────────────────
  const handleDownload = useCallback(async () => {
    setShowAuth(false);
    setShowPayment(false);
    setIsExporting(true);
    setTimeout(async () => {
      try {
        const el = (document.querySelector('#t2-export-source .t2-canvas-container') ||
          document.querySelector('.t2-canvas-container')) as HTMLElement;
        if (!el) throw new Error('Canvas not found');
        await exportResumePDF(el, 'Resume_ClassicPro.pdf');
        showMsg('✓ Download complete!');
      } catch (err) {
        console.error(err);
        showMsg('Failed to generate PDF — please try again.');
      } finally { setIsExporting(false); }
    }, 800);
  }, [showMsg]);

  const preparePdf = useCallback(async (): Promise<Blob | null> => {
    try {
      await document.fonts.ready;
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      await new Promise((r) => setTimeout(r, 150));
      const el = (document.querySelector('#t2-export-source .t2-canvas-container') ||
        document.querySelector('.t2-canvas-container')) as HTMLElement;
      if (!el) return null;
      return await generateT2PdfBlob(el);
    } catch (e) {
      console.warn('preparePdf T2 failed', e);
      return null;
    }
  }, []);


  useEffect(() => {
    if (!isLoaded || typeof window === 'undefined') return;

    const params = new URLSearchParams(window.location.search);

    if (params.get('auto_download') !== '1') return;

    // Remove auto_download parameter to prevent repeated downloads
    params.delete('auto_download');

    const clean = params.toString();

    window.history.replaceState(
      {},
      '',
      `${window.location.pathname}${clean ? `?${clean}` : ''}`
    );

    // Trigger download asynchronously after the effect completes
    const timer = window.setTimeout(() => {
      void handleDownload();
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [isLoaded, handleDownload]);

  const handleOpenAddSection = useCallback((afterIdx: number) => {
    setInsertAfterIdx(afterIdx);
    setShowAddSection(true);
  }, []);

  const handleAddFromModal = useCallback((type: string, title: string, afterIdxOverride?: number | null) => {
    const id = `custom-${type}-${nanoid(5)}`;
    const preset = PRESETS[type] ?? PRESETS.custom;
    const effectiveAfterIdx = afterIdxOverride !== undefined ? afterIdxOverride : insertAfterIdx;

    setAppState(prevAppState => {
      const prev = prevAppState.data;
      const nextOrder = [...prev.sectionOrder];
      const insertAt = effectiveAfterIdx !== null ? effectiveAfterIdx + 1 : nextOrder.length;
      nextOrder.splice(insertAt, 0, id);

      return {
        ...prevAppState,
        data: {
          ...prev,
          sectionOrder: nextOrder,
          sectionLabels: { ...prev.sectionLabels, [id]: title },
          customSections: [...prev.customSections, { id, label: title, entries: preset.map(e => ({ ...e, id: nanoid() })) }],
        }
      };
    });
    setShowAddSection(false);
    setInsertAfterIdx(null);
  }, [insertAfterIdx, setAppState]);

  const handleDropSection = useCallback((
    payload: { type: string; label: string },
    afterIdx?: number | null
  ) => {
    setIsDragActive(false);
    handleAddFromModal(payload.type, payload.label, afterIdx);
    showMsg(`✓ Added "${payload.label}" section`);
  }, [handleAddFromModal, showMsg]);

  const handleAddCustom = useCallback((fields: CustomSectionFields) => {
    const id = `custom-${nanoid(5)}`;

    const newEntry = {
      id: nanoid(),
      title: fields.title ? 'Custom Title' : '',
      subtitle: '',
      datePeriod: fields.date ? 'Date' : '',
      icon: fields.icon ? 'star' : undefined,
      bullets: fields.description ? ['Description of this entry.'] : [],
    };

    setAppState(prevAppState => {
      const prev = prevAppState.data;
      const nextOrder = [...prev.sectionOrder];
      const insertAt = insertAfterIdx !== null ? insertAfterIdx + 1 : nextOrder.length;
      nextOrder.splice(insertAt, 0, id);

      return {
        ...prevAppState,
        data: {
          ...prev,
          sectionOrder: nextOrder,
          sectionLabels: { ...prev.sectionLabels, [id]: 'Custom Title' },
          customSections: [...prev.customSections, { id, label: 'Custom Title', fields, entries: [newEntry] }],
        }
      };
    });
    setShowAddSection(false);
  }, [insertAfterIdx, setAppState]);



  return (
    <div className="flex flex-col h-screen bg-[#F5F5F5] overflow-hidden">
      <BuilderNavbar
        onReset={() => setShowResetModal(true)}
        onRearrange={() => setShowRearrange(true)}
        onDesign={() => setShowDesign(v => !v)}
        onUndo={history.undo}
        onRedo={history.redo}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
      />

      {/* Main row — each column independently scrolls */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Design sidebar — scrolls independently */}
        {showDesign && (
          <aside className="h-full overflow-y-auto shrink-0">
            <DesignSidebar
              isOpen={showDesign}
              onClose={() => setShowDesign(false)}
              settings={t2ToAts(design)}
              onChange={(patch: Partial<DesignSettings>) => setAppState(prev => ({ ...prev, design: applyAtsPatch(patch, prev.design) }))}
            />
          </aside>
        )}

        {/* ── Left Custom Section Sidebar ── */}
        <SectionsPanelSidebar
          accentColor={design.accentColor}
          usedSectionLabels={data.sectionOrder.map(id => data.sectionLabels?.[id] || id)}
          onAdd={(type, title) => handleAddFromModal(type, title)}
          onDragStateChange={setIsDragActive}
          isCollapsed={isSidebarCollapsed}
          onToggleCollapse={() => setIsSidebarCollapsed(v => !v)}
          targetInfo={
            insertAfterIdx !== null ? {
              column: 'main',
              sectionLabel: data.sectionOrder[insertAfterIdx] ? (data.sectionLabels?.[data.sectionOrder[insertAfterIdx]] || data.sectionOrder[insertAfterIdx]) : undefined,
            } : null
          }
          onClearTarget={() => setInsertAfterIdx(null)}
        />

        {/* Canvas area — scrolls independently, shifted right to use empty space */}
        <main
          className="flex-1 overflow-y-auto py-8 px-6 sm:px-10 flex justify-center"
          ref={containerRef as React.RefObject<HTMLDivElement>}
          {...panHandlers}
          style={{ cursor: mode === 'pan' ? (isPanning ? 'grabbing' : 'grab') : 'default' }}
        >
          {/* wrapper exposes the scaled footprint; inner has the true A4 layout */}
          <div style={{ width: A4_W * zoom, transition: isPanning ? 'none' : 'width 0.2s' }}>
            <div
              ref={editorRef}
              style={{ width: A4_W, transform: `scale(${zoom})`, transformOrigin: 'top left', transition: isPanning ? 'none' : 'transform 0.2s' }}
              className={`relative ${isExporting ? 'pointer-events-none' : ''}`}
            >
              <ResumeCanvasT2
                data={data}
                onChange={(d) => setAppState(prev => ({ ...prev, data: d }))}
                designSettings={design}
                onOpenAddSection={handleOpenAddSection}
                isDragActive={isDragActive}
                onDropSection={handleDropSection}
              />
              <PageOverlays layout={layout} config={T2_PAGE} branding={design.showBranding ? T2_BRANDING : null} />
            </div>
          </div>
        </main>

        <CanvasToolbar zoom={zoom} setZoom={setZoom} mode={mode} setMode={setMode} />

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

      {/* Status Toast */}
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

      <PreviewModalT2 isOpen={showPreview} onClose={() => setShowPreview(false)} data={data} designSettings={design} />
      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} onLogin={() => { setShowAuth(false); setShowPayment(true); }} />
      <PaymentModal isOpen={showPayment} onClose={() => setShowPayment(false)} onSuccess={handleDownload} builderSlug="template-2" onPreparePdf={preparePdf} />
      <ShareModal isOpen={showShare} onClose={() => setShowShare(false)} />

      <div style={{ position: 'fixed', top: -99999, left: -99999, width: 794, pointerEvents: 'none', zIndex: -1 }}>
        <div id="t2-export-source" ref={sourceRef}>
          <ResumeCanvasT2 data={data} onChange={() => { }} designSettings={design} isPreviewMode={true} />
        </div>
      </div>

      {showRearrange && (
        <RearrangeModalT2
          sections={buildRearrangeSections(data)}
          onReorder={reordered => setAppState(prev => ({
            ...prev,
            data: {
              ...prev.data,
              sectionOrder: reordered.map(s => s.id),
            }
          }))}
          onClose={() => setShowRearrange(false)}
        />
      )}
      {showResetModal && (
        <ResetConfirmModal onConfirm={handleReset} onCancel={() => setShowResetModal(false)} />
      )}

      <AddSectionModalT2
        isOpen={showAddSection}
        onClose={() => setShowAddSection(false)}
        onAdd={handleAddFromModal}
        onAddCustom={handleAddCustom}
        usedSectionLabels={data.sectionOrder.map(id => data.sectionLabels?.[id] || id)}
        accentColor={design.accentColor}
      />
    </div>
  );
}
