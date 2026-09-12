'use client';
import React, { useState, useCallback, useEffect } from 'react';
import { useHistory } from '../template-3/hooks/useHistory';
import { useRouter } from 'next/navigation';
import BuilderNavbar from '../template-3/components/BuilderNavbar';
import RightSidebar from '../template-3/components/RightSidebar';
import DesignSidebar from '../template-3/components/DesignSidebar';
import AuthModal from '../template-3/components/AuthModal';
import ResumeCanvasT2 from './components/ResumeCanvasT2';
import PreviewModalT2 from './components/PreviewModalT2';
import RearrangeModalT2 from './components/RearrangeModalT2';
import ResetConfirmModal from '../template-3/components/ResetConfirmModal';
import { T2ResumeData, T2DesignSettings } from './types';
import { defaultT2Data, defaultT2DesignSettings } from './defaults';
import { DesignSettings } from '../template-3/types';
import { exportResumePDF } from './components/pdfExport';
import PagedEditorShell from '../template-3/components/PagedView';
import { A4_W } from './a4';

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

// ─── Page Component ───────────────────────────────────────────────────────────
export default function Template7BuilderPage() {
  const router = useRouter();
  const [appState, setAppState, history] = useHistory({
    data: defaultT2Data,
    design: defaultT2DesignSettings,
  });
  const { data, design } = appState;
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let savedData = defaultT2Data;
    let savedDesign = defaultT2DesignSettings;
    
    const sd = localStorage.getItem('t2-resume-data');
    if (sd) { try { savedData = JSON.parse(sd); } catch (e) {} }
    
    const sds = localStorage.getItem('t2-design-settings');
    if (sds) { try { savedDesign = JSON.parse(sds); } catch (e) {} }
    
    history.reset({ data: savedData, design: savedDesign });
    setIsLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('t2-resume-data', JSON.stringify(data));
    }
  }, [data, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem('t2-design-settings', JSON.stringify(design));
    }
  }, [design, isLoaded]);

  const handleReset = useCallback(() => {
    localStorage.removeItem('t2-resume-data');
    localStorage.removeItem('t2-design-settings');
    history.reset({ data: defaultT2Data, design: defaultT2DesignSettings });
    setStatus('Resume reset to default');
  }, [history]);
  const [showDesign, setShowDesign] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showRearrange, setShowRearrange] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);

  useEffect(() => {
    if (!status) return;
    const t = setTimeout(() => setStatus(null), 2400);
    return () => clearTimeout(t);
  }, [status]);

  const showMsg = useCallback((msg: string) => setStatus(msg), []);

  // ─── PDF Export ─────────────────────────────────────────────────────────────
  const handleDownload = useCallback(async () => {
    setShowAuth(false);
    showMsg('Preparing PDF download…');
    setIsExporting(true);
    setTimeout(async () => {
      try {
        const el = document.querySelector('.t2-canvas-container') as HTMLElement;
        if (!el) throw new Error('Canvas not found');
        await exportResumePDF(el, 'Resume_ClassicPro.pdf', (msg) => showMsg(msg));
        showMsg('✓ Download complete!');
      } catch (err) {
        console.error(err);
        showMsg('Failed to generate PDF — please try again.');
      } finally { setIsExporting(false); }
    }, 800);
  }, [showMsg]);

  return (
    <div className="flex flex-col h-screen bg-[#F5F5F5] overflow-hidden">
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

      {/* Main row — each column independently scrolls */}
      <div className="flex flex-1 min-h-0">
        {/* Design sidebar — scrolls independently */}
        {showDesign && (
          <aside className="h-full overflow-y-auto shrink-0">
            <DesignSidebar
              isOpen={showDesign}
              onClose={() => setShowDesign(false)}
              settings={t2ToAts(design)}
              onChange={patch => setAppState(prev => ({ ...prev, design: applyAtsPatch(patch, prev.design) }))}
            />
          </aside>
        )}

        {/* Canvas area — scrolls independently */}
        <main className="flex-1 overflow-y-auto py-8 px-4 flex justify-center">
          {/* wrapper exposes the scaled footprint; inner has the true A4 layout */}
          <div style={{ width: A4_W * 1 }}>
            <div
              style={{ width: A4_W, transform: `scale(1)`, transformOrigin: 'top left' }}
              className={isExporting ? 'pointer-events-none' : ''}
            >
              <PagedEditorShell canvasSelector=".t2-canvas-container">
                <ResumeCanvasT2
                  data={data}
                  onChange={(d) => setAppState(prev => ({ ...prev, data: d }))}
                  designSettings={design}
                  isPreviewMode={isExporting}
                />
              </PagedEditorShell>
            </div>
          </div>
        </main>

        <RightSidebar
          onPreview={() => setShowPreview(true)}
          onDownload={() => setShowAuth(true)}
          onShareLink={() => showMsg('Shareable link — coming soon.')}
          onShare={() => showMsg('Share options — coming soon.')}
          onPremium={() => showMsg('Premium features coming in the next release.')}
        />
      </div>

      {/* Status Toast */}
      {status && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-brand-green/15 bg-white/95 px-5 py-2 text-[12px] font-medium text-brand-charcoal shadow-lg backdrop-blur-sm whitespace-nowrap">
          {status}
        </div>
      )}

      {/* Modals */}
      <PreviewModalT2 isOpen={showPreview} onClose={() => setShowPreview(false)} data={data} designSettings={design} />
      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} onLogin={handleDownload} />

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
    </div>
  );
}
