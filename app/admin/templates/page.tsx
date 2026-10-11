"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutTemplate,
  Eye,
  Edit,
  ExternalLink,
  CheckCircle,
  XCircle,
  Star,
  Sparkles,
  TrendingUp,
  Sliders,
  Check
} from "lucide-react";
import { adminStore, TemplateItem } from "@/lib/admin-store";
import { useAdminToast } from "@/components/admin/AdminToastContext";

// Live Preview Modals from Builder
import PreviewModalT1 from "@/app/builder/template-1/components/PreviewModalT1";
import { defaultT1Data, defaultT1DesignSettings } from "@/app/builder/template-1/defaults";

import PreviewModalT2 from "@/app/builder/template-2/components/PreviewModalT2";
import { defaultT2Data, defaultT2DesignSettings } from "@/app/builder/template-2/defaults";

import PreviewModalT3 from "@/app/builder/template-3/components/modals/PreviewModalT3";
import ResumeCanvasT3 from "@/app/builder/template-3/components/ResumeCanvas";
import {
  defaultResumeData as defaultT3Data,
  defaultDesignSettings as defaultT3DesignSettings,
  defaultSections as defaultT3Sections
} from "@/app/builder/template-3/defaults";

export default function AdminManageTemplatesPage() {
  const { toast } = useAdminToast();
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [editingTemplate, setEditingTemplate] = useState<TemplateItem | null>(null);
  const [previewTemplateId, setPreviewTemplateId] = useState<number | null>(null);

  const loadTemplates = () => {
    setTemplates(adminStore.getTemplates());
  };

  useEffect(() => {
    loadTemplates();
    window.addEventListener("admin_store_updated", loadTemplates);
    return () => window.removeEventListener("admin_store_updated", loadTemplates);
  }, []);

  const handleToggleActive = (id: string, name: string) => {
    const updated = adminStore.toggleTemplateStatus(id);
    if (updated) {
      toast(`"${name}" is now ${updated.status === "active" ? "Active" : "Disabled"}`, "info");
    }
  };

  const handleTogglePremium = (id: string, name: string) => {
    const updated = adminStore.toggleTemplatePremium(id);
    if (updated) {
      toast(
        `"${name}" access tier set to ${updated.isPremium ? "Pro Only" : "Free"}`,
        "success"
      );
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplate) return;

    adminStore.updateTemplate(editingTemplate.id, editingTemplate);
    toast(`Template "${editingTemplate.name}" updated successfully!`, "success");
    setEditingTemplate(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 font-heading">
            Manage Core Templates
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Control availability, tier access (Free vs Pro), and ATS scoring for the platform's core templates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand-purple" />
            3 Active Templates
          </span>
        </div>
      </div>

      {/* 3 Templates Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {templates.slice(0, 3).map((tpl, index) => {
          const templateNumber = index + 1; // 1, 2, or 3
          const isActive = tpl.status === "active";
          const isPro = tpl.isPremium;

          return (
            <div
              key={tpl.id}
              className={`bg-white rounded-2xl border transition-all duration-300 flex flex-col overflow-hidden shadow-xs hover:shadow-md ${
                isActive ? "border-slate-200" : "border-slate-300 opacity-80"
              }`}
            >
              {/* Thumbnail Container */}
              <div className="relative aspect-[1/1.25] bg-slate-100 overflow-hidden border-b border-slate-100 group">
                <Image
                  src={tpl.image}
                  alt={tpl.name}
                  fill
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  unoptimized
                />

                {/* Badges on Thumbnail */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                  <span
                    className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs ${
                      isActive ? "bg-slate-900 text-white" : "bg-slate-700 text-slate-200"
                    }`}
                  >
                    {isActive ? "Active" : "Disabled"}
                  </span>

                  <span
                    className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1 ${
                      isPro
                        ? "bg-brand-purple text-white"
                        : "bg-white text-slate-800 border border-slate-200"
                    }`}
                  >
                    {isPro && <Star className="w-2.5 h-2.5 fill-white" />}
                    {isPro ? "Pro Tier" : "Free Tier"}
                  </span>
                </div>

                <div className="absolute top-3 right-3 z-10">
                  <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-white/95 text-slate-900 shadow-xs border border-slate-200">
                    {tpl.atsScore}% ATS
                  </span>
                </div>

                {/* Hover Quick Actions */}
                <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-4 backdrop-blur-xs">
                  <button
                    onClick={() => setPreviewTemplateId(templateNumber)}
                    className="w-full py-2 px-3 bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" /> Live Preview
                  </button>

                  <Link
                    href={`/builder/${tpl.slug}`}
                    target="_blank"
                    className="w-full text-center py-2 px-3 bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500" /> Open in Builder
                  </Link>

                  <button
                    onClick={() => setEditingTemplate({ ...tpl })}
                    className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Edit className="w-3.5 h-3.5 text-slate-300" /> Edit Details
                  </button>
                </div>
              </div>

              {/* Template Content & Controls */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-purple">
                        Template {templateNumber} • {tpl.category}
                      </span>
                      <h3 className="font-bold text-slate-900 text-base leading-snug">
                        {tpl.name}
                      </h3>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {tpl.description}
                  </p>

                  <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                    <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
                    <span><strong>{tpl.totalUses.toLocaleString()}</strong> resumes built</span>
                  </div>
                </div>

                {/* Quick Toggle Controls */}
                <div className="pt-3 border-t border-slate-100 space-y-2.5">
                  {/* Status Toggle */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">Template Status</span>
                    <button
                      onClick={() => handleToggleActive(tpl.id, tpl.name)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        isActive ? "bg-brand-purple" : "bg-slate-200"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          isActive ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Tier Access Toggle */}
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-700">Requires Pro Plan</span>
                    <button
                      onClick={() => handleTogglePremium(tpl.id, tpl.name)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        isPro ? "bg-brand-purple" : "bg-slate-200"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          isPro ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* Action Buttons Row */}
                <div className="pt-2 flex items-center gap-2">
                  <Link
                    href={`/builder/${tpl.slug}`}
                    target="_blank"
                    className="flex-1 text-center py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-slate-500" /> Test Builder
                  </Link>

                  <button
                    onClick={() => setEditingTemplate({ ...tpl })}
                    className="py-2 px-3 rounded-xl border border-slate-200 hover:border-brand-purple text-slate-700 hover:text-brand-purple text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                  >
                    <Edit className="w-3.5 h-3.5 text-slate-500" /> Edit
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Template Modal */}
      {editingTemplate && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 font-heading">
                Edit {editingTemplate.name}
              </h3>
              <button
                onClick={() => setEditingTemplate(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Display Title</label>
                <input
                  type="text"
                  required
                  value={editingTemplate.name}
                  onChange={(e) =>
                    setEditingTemplate({ ...editingTemplate, name: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Category</label>
                  <select
                    value={editingTemplate.category}
                    onChange={(e) =>
                      setEditingTemplate({ ...editingTemplate, category: e.target.value as any })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  >
                    <option value="Corporate">Corporate</option>
                    <option value="Creative">Creative</option>
                    <option value="Modern">Modern</option>
                    <option value="Executive">Executive</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">ATS Pass Score (%)</label>
                  <input
                    type="number"
                    min="50"
                    max="100"
                    value={editingTemplate.atsScore}
                    onChange={(e) =>
                      setEditingTemplate({
                        ...editingTemplate,
                        atsScore: parseInt(e.target.value) || 95
                      })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description</label>
                <textarea
                  rows={3}
                  value={editingTemplate.description}
                  onChange={(e) =>
                    setEditingTemplate({
                      ...editingTemplate,
                      description: e.target.value
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingTemplate(null)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold bg-brand-purple text-white hover:bg-brand-purple-dark rounded-xl shadow-md"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Live Preview Modals */}
      {previewTemplateId === 1 && (
        <PreviewModalT1
          isOpen={true}
          onClose={() => setPreviewTemplateId(null)}
          data={defaultT1Data}
          designSettings={defaultT1DesignSettings}
        />
      )}

      {previewTemplateId === 2 && (
        <PreviewModalT2
          isOpen={true}
          onClose={() => setPreviewTemplateId(null)}
          data={defaultT2Data as any}
          designSettings={defaultT2DesignSettings as any}
        />
      )}

      {previewTemplateId === 3 && (
        <>
          <PreviewModalT3
            isOpen={true}
            onClose={() => setPreviewTemplateId(null)}
            data={defaultT3Data}
            designSettings={defaultT3DesignSettings}
            sectionOrder={defaultT3Sections.map((s) => s.id)}
            isAtsMode={true}
          />
          <div
            id="t3-shared-canvas"
            aria-hidden
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: 794,
              opacity: 0,
              pointerEvents: "none",
              zIndex: -1
            }}
          >
            <ResumeCanvasT3
              data={defaultT3Data}
              sectionOrder={defaultT3Sections.map((s) => s.id)}
              activeSection={null}
              onSectionClick={() => {}}
              onChange={() => {}}
              onSectionsChange={() => {}}
              isAtsMode={true}
              isPreviewMode={true}
              designSettings={defaultT3DesignSettings}
              hideBranding
            />
          </div>
        </>
      )}
    </div>
  );
}
