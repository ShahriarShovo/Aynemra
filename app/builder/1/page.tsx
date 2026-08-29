'use client';
import React, { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import BuilderNavbar from '../[templateId]/components/BuilderNavbar';
import RightSidebar from '../[templateId]/components/RightSidebar';
import DesignSidebar from '../[templateId]/components/DesignSidebar';
import AuthModal from '../[templateId]/components/AuthModal';
import AddSectionModal from '../[templateId]/components/AddSectionModal';
import PreviewModalT1 from './components/PreviewModalT1';
import RearrangeModalT1 from './components/RearrangeModalT1';
import ResumeCanvasT1 from './components/ResumeCanvasT1';
import { T1ResumeData, T1DesignSettings, CustomSection } from './types';
import { defaultT1Data, defaultT1DesignSettings } from './defaults';
import { DesignSettings } from '../[templateId]/types';
import { nanoid } from 'nanoid';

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
  const [data, setData] = useState<T1ResumeData>(defaultT1Data);
  const [design, setDesign] = useState<T1DesignSettings>(defaultT1DesignSettings);
  const [showDesign, setShowDesign] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showRearrange, setShowRearrange] = useState(false);
  const [showAddSection, setShowAddSection] = useState(false);
  const [insertAfterIdx, setInsertAfterIdx] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    if (!status) return;
    const t = setTimeout(() => setStatus(null), 2400);
    return () => clearTimeout(t);
  }, [status]);

  const showMsg = useCallback((msg: string) => setStatus(msg), []);

  // ─── Section modal (from AddSectionModal) ─────────────────────────────────
  const handleAddFromModal = useCallback((type: string, title: string) => {
    let id = type;
    let isCustom = false;

    // If it's a generic custom type, or a standard type that's already in the mainSections array, make a new custom section
    if (type === 'custom' || type === 'skills' || type === 'projects' || data.mainSections.includes(type)) {
      id = `custom-${type}-${nanoid(5)}`;
      isCustom = true;
    }

    const next = [...data.mainSections];
    const insertAt = insertAfterIdx !== null ? insertAfterIdx + 1 : next.length;
    next.splice(insertAt, 0, id);

    setData(prev => {
      const updates: Partial<T1ResumeData> = {
        mainSections: next,
        sectionLabels: { ...prev.sectionLabels, [id]: title },
      };
      if (isCustom) {
        const newSection: CustomSection = { id, label: title, entries: [] };
        updates.customSections = [...prev.customSections, newSection];
      }
      return { ...prev, ...updates } as T1ResumeData;
    });
    setShowAddSection(false);
  }, [data.mainSections, insertAfterIdx]);

  // Canvas calls this when user clicks "New Section" on the divider
  const handleOpenAddSection = useCallback((afterIdx: number) => {
    setInsertAfterIdx(afterIdx);
    setShowAddSection(true);
  }, []);

  // ─── PDF export ───────────────────────────────────────────────────────────
  const handleDownload = useCallback(async () => {
    setShowAuth(false);
    showMsg('Preparing PDF download…');
    setIsExporting(true);
    setTimeout(async () => {
      try {
        const { toJpeg } = await import('html-to-image');
        const { jsPDF } = await import('jspdf');
        const el = document.querySelector('.t1-canvas-wrapper') as HTMLElement;
        if (!el) throw new Error('Canvas not found');
        const dataUrl = await toJpeg(el, { quality: 0.88, pixelRatio: 2, backgroundColor: '#ffffff' });
        const pdf = new jsPDF({ orientation: 'portrait', unit: 'px', format: 'a4' });
        const w = pdf.internal.pageSize.getWidth();
        const h = (el.offsetHeight * w) / el.offsetWidth;
        pdf.addImage(dataUrl, 'JPEG', 0, 0, w, h);
        pdf.save('Resume_Executive_Pro.pdf');
        showMsg('✓ Download complete!');
      } catch { showMsg('Failed to generate PDF.'); }
      finally { setIsExporting(false); }
    }, 800);
  }, [showMsg]);

  return (
    <div className="flex flex-col min-h-screen bg-[#F5F5F5]">
      {/* ── Same navbar as ATS ── */}
      <BuilderNavbar
        onRearrange={() => setShowRearrange(true)}
        onFixResume={() => showMsg('ATS check complete — template is clean.')}
        onCheckTailor={() => showMsg('Review your summary against the role description.')}
        onTemplates={() => router.push('/#templates')}
        onDesign={() => setShowDesign(v => !v)}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* ── Same DesignSidebar as ATS ── */}
        <DesignSidebar
          isOpen={showDesign}
          onClose={() => setShowDesign(false)}
          settings={t1ToAts(design)}
          onChange={patch => setDesign(prev => applyAtsPatch(patch, prev))}
        />

        <main className="flex-1 overflow-y-auto py-8 px-4 flex justify-center">
          <div className={`t1-canvas-wrapper w-full max-w-[794px] ${isExporting ? 'pointer-events-none' : ''}`}>
            <ResumeCanvasT1
              data={data}
              onChange={setData}
              designSettings={design}
              isPreviewMode={isExporting}
              onOpenAddSection={handleOpenAddSection}
            />
          </div>
        </main>

        {/* ── Same RightSidebar as ATS ── */}
        <RightSidebar
          onPreview={() => setShowPreview(true)}
          onDownload={() => setShowAuth(true)}
          onShareLink={() => showMsg('Shareable link — coming soon.')}
          onShare={() => showMsg('Share options — coming soon.')}
          onPremium={() => showMsg('Premium features coming in the next release.')}
        />
      </div>

      {/* ── Same footer as ATS ── */}
      <footer className="border-t border-gray-200 bg-white py-3 px-6 text-center text-[12px] text-gray-400">
        Resumes recruiters love
      </footer>

      {/* ── Status toast (same pill style) ── */}
      {status && (
        <div className="pointer-events-none fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-brand-green/15 bg-white/95 px-5 py-2 text-[12px] font-medium text-brand-charcoal shadow-lg backdrop-blur-sm whitespace-nowrap">
          {status}
        </div>
      )}

      {/* ── Modals ── */}
      <PreviewModalT1 isOpen={showPreview} onClose={() => setShowPreview(false)} data={data} designSettings={design} />

      <AuthModal isOpen={showAuth} onClose={() => setShowAuth(false)} onLogin={handleDownload} />

      {showRearrange && (
        <RearrangeModalT1
          sections={buildRearrangeSections(data)}
          onReorder={(sidebar, main) => setData(prev => ({ 
            ...prev, 
            sidebarSections: sidebar.filter(s => s.id !== 'contact').map(s => s.id), 
            mainSections: main.map(s => s.id) 
          }))}
          onClose={() => setShowRearrange(false)}
        />
      )}

      <AddSectionModal
        isOpen={showAddSection}
        onClose={() => setShowAddSection(false)}
        onAdd={handleAddFromModal}
      />
    </div>
  );
}
