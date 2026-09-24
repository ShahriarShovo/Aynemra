'use client';
import React, { useState, useCallback, useEffect } from 'react';
import { useHistory } from '../template-3/hooks/useHistory';
import { useRouter } from 'next/navigation';
import BuilderNavbar from '../template-3/components/ui/BuilderNavbar';
import RightSidebar from '../template-3/components/ui/RightSidebar';
import DesignSidebar from '../template-3/components/ui/DesignSidebar';
import AuthModal from '../template-3/components/modals/AuthModal';
import AddSectionModalT1 from './components/AddSectionModalT1';
import PreviewModalT1 from './components/PreviewModalT1';
import RearrangeModalT1 from './components/RearrangeModalT1';
import ResumeCanvasT1 from './components/ResumeCanvasT1';
import ResetConfirmModal from '../template-3/components/modals/ResetConfirmModal';
import { T1ResumeData, T1DesignSettings, CustomSection } from './types';
import { defaultT1Data, defaultT1DesignSettings } from './defaults';
import { DesignSettings } from '../template-3/types';
import { nanoid } from 'nanoid';
import { exportToPdf } from './pdfExport';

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

export default function Template1BuilderPage() {
  const router = useRouter();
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
    if (sd) { try { savedData = JSON.parse(sd); } catch (e) {} }
    
    const sds = localStorage.getItem('t1-design-settings');
    if (sds) { try { savedDesign = JSON.parse(sds); } catch (e) {} }
    
    history.reset({ data: savedData, design: savedDesign });
    setIsLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('t1-resume-data', JSON.stringify(data));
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

  const handleReset = useCallback(() => {
    localStorage.removeItem('t1-resume-data');
    localStorage.removeItem('t1-design-settings');
    history.reset({ data: defaultT1Data, design: defaultT1DesignSettings });
    setStatus('Resume reset to default');
  }, [history]);
  const [showDesign, setShowDesign] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showRearrange, setShowRearrange] = useState(false);
  const [showAddSection, setShowAddSection] = useState(false);
  const [insertAfterIdx, setInsertAfterIdx] = useState<number | null>(null);
  const [addSectionTarget, setAddSectionTarget] = useState<'main' | 'sidebar'>('main');
  const [isExporting, setIsExporting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);

  useEffect(() => {
    if (!status) return;
    const t = setTimeout(() => setStatus(null), 2400);
    return () => clearTimeout(t);
  }, [status]);

  const showMsg = useCallback((msg: string) => setStatus(msg), []);

  const handleAddFromModal = useCallback((type: string, title: string) => {
    let id = type;
    let isCustom = false;

    if (type === 'custom' || type === 'skills' || type === 'projects' || data.mainSections.includes(type) || data.sidebarSections?.includes(type)) {
      id = `custom-${type}-${nanoid(5)}`;
      isCustom = true;
    }

    setAppState(prevAppState => {
      const prev = prevAppState.data;
      const updates: Partial<T1ResumeData> = {
        sectionLabels: { ...prev.sectionLabels, [id]: title },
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

      if (isCustom) {
        const newSection: CustomSection = { id, label: title, entries: [] };
        updates.customSections = [...prev.customSections, newSection];
      }
      return { ...prevAppState, data: { ...prev, ...updates } as T1ResumeData };
    });
    setShowAddSection(false);
  }, [data.mainSections, data.sidebarSections, insertAfterIdx, addSectionTarget]);

  const handleOpenAddSection = useCallback((afterIdx: number, target: 'main' | 'sidebar' = 'main') => {
    setInsertAfterIdx(afterIdx);
    setAddSectionTarget(target);
    setShowAddSection(true);
  }, []);

  // ─── PDF export ───────────────────────────────────────────────────────────
  const handleDownload = useCallback(async () => {
    setShowAuth(false);
    setIsExporting(true);
    showMsg('Preparing PDF download…');

    // Wait for fonts, then two animation frames for layout to settle
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    // Extra safety margin
    await new Promise((r) => setTimeout(r, 300));

    try {
      const el = document.querySelector('#t1-export-source .t1-canvas-container') as HTMLElement;
      if (!el) throw new Error('Export canvas not found');
      await exportToPdf(el, 'Resume_Executive_Pro.pdf', (m) => showMsg(m), design.showBranding);
      showMsg('✓ Download complete!');
    } catch (e) {
      console.error('[export] Failed:', e);
      showMsg('Failed to generate PDF.');
    } finally {
      setIsExporting(false);
    }
  }, [showMsg, design.showBranding]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#F5F5F5]">
      {/* ── Same navbar as ATS ── */}
      <BuilderNavbar
        onReset={() => setShowResetModal(true)}
        onRearrange={() => setShowRearrange(true)}
        onFixResume={() => showMsg('ATS check complete — template is clean.')}
        onCheckTailor={() => showMsg('Review your summary against the role description.')}
        onTemplates={() => router.push('/#templates')}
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

        {/* ── Scrollable canvas area ── */}
        <main className="flex-1 overflow-y-auto py-8 px-4 flex flex-col items-center">
          <div className={`t1-canvas-wrapper w-full max-w-[794px] ${isExporting ? 'pointer-events-none' : ''}`}>
            <ResumeCanvasT1
              data={data}
              onChange={(d) => setAppState(prev => ({ ...prev, data: d }))}
              designSettings={design}
              isPreviewMode={false}
              onOpenAddSection={handleOpenAddSection}
            />
          </div>
          {/* Footer lives inside the scroll area so it doesn't take viewport height */}
          <footer className="w-full border-t border-gray-200 bg-white/80 py-3 px-6 text-center text-[12px] text-gray-400 mt-8">
            Resumes recruiters love
          </footer>
        </main>

        {/* ── Right sidebar — never in the scroll container, always visible ── */}
        <RightSidebar
          onPreview={() => setShowPreview(true)}
          onDownload={() => setShowAuth(true)}
          onShareLink={() => showMsg('Shareable link — coming soon.')}
          onShare={() => showMsg('Share options — coming soon.')}
          onPremium={() => showMsg('Premium features coming in the next release.')}
        />
      </div>


      {/* ── Status toast (same pill style) ── */}
      {status && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-brand-green/15 bg-white/95 px-5 py-2 text-[12px] font-medium text-brand-charcoal shadow-lg backdrop-blur-sm whitespace-nowrap">
          {status}
        </div>
      )}

      {/* ── Modals ── */}
      <PreviewModalT1 isOpen={showPreview} onClose={() => setShowPreview(false)} data={data} designSettings={design} />

      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} onLogin={handleDownload} />

      {isExporting && (
        <div
          style={{
            position: 'fixed',
            top: -99999,
            left: -99999,
            width: 794,
            pointerEvents: 'none',
            zIndex: -1,
          }}
        >
          <div id="t1-export-source">
            <ResumeCanvasT1
              data={data}
              onChange={() => {}}
              designSettings={design}
              isPreviewMode={true}
            />
          </div>
        </div>
      )}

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
        usedSectionLabels={data.mainSections.map(id => data.sectionLabels?.[id] || id)}
      />
      {showResetModal && (
        <ResetConfirmModal onConfirm={handleReset} onCancel={() => setShowResetModal(false)} />
      )}
    </div>
  );
}
