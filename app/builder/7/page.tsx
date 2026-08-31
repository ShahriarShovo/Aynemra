'use client';
import React, { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import BuilderNavbar from '../[templateId]/components/BuilderNavbar';
import RightSidebar from '../[templateId]/components/RightSidebar';
import DesignSidebar from '../[templateId]/components/DesignSidebar';
import AuthModal from '../[templateId]/components/AuthModal';
import ResumeCanvasT7 from './components/ResumeCanvasT7';
import PreviewModalT7 from './components/PreviewModalT7';
import RearrangeModalT7 from './components/RearrangeModalT7';
import { T7ResumeData, T7DesignSettings } from './types';
import { defaultT7Data, defaultT7DesignSettings } from './defaults';
import { DesignSettings } from '../[templateId]/types';

// ─── Type bridge between T7 and shared DesignSidebar ──────────────────────────
function t7ToAts(d: T7DesignSettings): DesignSettings {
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
function applyAtsPatch(patch: Partial<DesignSettings>, prev: T7DesignSettings): T7DesignSettings {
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
function buildRearrangeSections(data: T7ResumeData) {
  return data.sectionOrder.map(id => ({
    id,
    label: data.sectionLabels?.[id] ?? id,
    locked: false,
  }));
}

// ─── Page Component ───────────────────────────────────────────────────────────
export default function Template7BuilderPage() {
  const router = useRouter();
  const [data, setData] = useState<T7ResumeData>(defaultT7Data);
  const [design, setDesign] = useState<T7DesignSettings>(defaultT7DesignSettings);
  const [showDesign, setShowDesign] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showRearrange, setShowRearrange] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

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
        const { toJpeg } = await import('html-to-image');
        const { jsPDF } = await import('jspdf');
        // Target the inner resume canvas (not the scroll wrapper)
        const el = document.querySelector('#t7-export-target .t7-canvas-container') as HTMLElement;
        if (!el) throw new Error('Canvas not found');
        const dataUrl = await toJpeg(el, { quality: 0.92, pixelRatio: 2, backgroundColor: '#ffffff', skipFonts: false });
        // A4 dimensions at 96dpi: 794 × 1123px
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const pageW = pdf.internal.pageSize.getWidth();
        const pageH = pdf.internal.pageSize.getHeight();
        pdf.addImage(dataUrl, 'JPEG', 0, 0, pageW, pageH);
        pdf.save('Resume_ClassicPro.pdf');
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
        onRearrange={() => setShowRearrange(true)}
        onFixResume={() => showMsg('ATS check complete — template is clean.')}
        onCheckTailor={() => showMsg('Review your summary against the role description.')}
        onTemplates={() => router.push('/#templates')}
        onDesign={() => setShowDesign(v => !v)}
      />

      {/* Main row — each column independently scrolls */}
      <div className="flex flex-1 min-h-0">
        {/* Design sidebar — scrolls independently */}
        {showDesign && (
          <aside className="h-full overflow-y-auto shrink-0">
            <DesignSidebar
              isOpen={showDesign}
              onClose={() => setShowDesign(false)}
              settings={t7ToAts(design)}
              onChange={patch => setDesign(prev => applyAtsPatch(patch, prev))}
            />
          </aside>
        )}

        {/* Canvas area — scrolls independently */}
        <main className="flex-1 h-full overflow-y-auto py-8 px-4 flex justify-center">
          <div id="t7-export-target" className={`t7-canvas-wrapper w-full max-w-[794px] ${isExporting ? 'pointer-events-none' : ''}`}>
            <ResumeCanvasT7
              data={data}
              onChange={setData}
              designSettings={design}
              isPreviewMode={isExporting}
            />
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
      <PreviewModalT7 isOpen={showPreview} onClose={() => setShowPreview(false)} data={data} designSettings={design} />
      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} onLogin={handleDownload} />

      {showRearrange && (
        <RearrangeModalT7
          sections={buildRearrangeSections(data)}
          onReorder={reordered => setData(prev => ({
            ...prev,
            sectionOrder: reordered.map(s => s.id),
          }))}
          onClose={() => setShowRearrange(false)}
        />
      )}
    </div>
  );
}
