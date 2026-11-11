"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { Edit, Sparkles, Trash2 } from "lucide-react";
import { fetchClient } from "@/lib/apiClient";
import { useAdminToast } from "@/components/admin/AdminToastContext";

const LOCAL_UI_MAP: Record<number, { name: string; category: string; image: string; slug: string }> = {
  1: { name: "The Professional", category: "Corporate", image: "/landing_page/templates/template-1.png", slug: "1" },
  2: { name: "Modern Tech", category: "Creative", image: "/landing_page/templates/template-2.png", slug: "2" },
  3: { name: "Executive Suite", category: "Corporate", image: "/landing_page/templates/template-3.png", slug: "3" },
};

interface ApiTemplate {
  id: number;
  template: number;
  template_name: string;
  is_free: boolean;
  has_discount: boolean;
  price: string;
  discount_price: string;
  final_price: string;
}

// Alias so the component state types are consistent
type ApiTemplateDetail = ApiTemplate;

interface ApiTemplateName {
  id: number;
  name: string;
}

export default function AdminManageTemplatesPage() {
  const { toast } = useAdminToast();
  
  // State
  const [templates, setTemplates] = useState<ApiTemplateDetail[]>([]);
  const [templateNames, setTemplateNames] = useState<ApiTemplateName[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modals State
  const [editingTemplate, setEditingTemplate] = useState<Partial<ApiTemplateDetail> | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [detailsData, namesData] = await Promise.all([
        fetchClient<ApiTemplateDetail[]>("product/cv-template-details/"),
        fetchClient<ApiTemplateName[]>("product/template-names/")
      ]);
      setTemplates(detailsData);
      setTemplateNames(namesData);
    } catch (error: any) {
      toast("Failed to load data from API", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const isEdit = !!editingTemplate?.id;
    
    try {
      const url = isEdit 
        ? `product/cv-template-details/${editingTemplate.id}/` 
        : `product/cv-template-details/`;
        
      await fetchClient(url, {
        method: isEdit ? "PATCH" : "POST",
        body: JSON.stringify({
          template: Number(editingTemplate?.template),
          price: editingTemplate?.price || "0",
          has_discount: editingTemplate?.has_discount || false,
          discount_price: editingTemplate?.discount_price || "0",
          is_free: editingTemplate?.is_free || false
        })
      });

      toast(`Template ${isEdit ? "updated" : "created"} successfully!`, "success");
      setEditingTemplate(null);
      setIsCreating(false);
      loadData();
    } catch (error: any) {
      toast(error.message || "Failed to save template", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this template pricing? This cannot be undone.")) return;
    try {
      await fetchClient(`product/cv-template-details/${id}/`, { method: "DELETE" });
      toast("Template deleted successfully", "success");
      loadData();
    } catch (error: any) {
      toast(error.message || "Failed to delete template", "error");
    }
  };

  if (isLoading) return <div className="p-10 text-center">Loading templates...</div>;

  const activeModalData = isCreating ? {} : editingTemplate;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 font-heading">
            Manage Template Pricing
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Control availability, pricing, and discounts for the platform's core templates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-brand-purple" />
            {templates.length} Templates Live
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {templates.map((tpl) => {
          const ui = LOCAL_UI_MAP[tpl.template] || { name: tpl.template_name, category: "Custom", image: "/landing_page/templates/template-1.png" };

          return (
            <div key={tpl.id} className="bg-white rounded-2xl border border-slate-200 flex flex-col overflow-hidden shadow-sm hover:shadow-md transition-all">
              <div className="relative aspect-[1/1.25] bg-slate-100 overflow-hidden border-b border-slate-100 group">
                <Image src={ui.image} alt={ui.name} fill className="object-cover object-top" unoptimized />
                
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-sm ${tpl.is_free ? "bg-slate-900 text-white" : "bg-brand-purple text-white"}`}>
                    {tpl.is_free ? "Free Tier" : "Paid Tier"}
                  </span>
                  {tpl.has_discount && (
                    <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full shadow-sm bg-red-500 text-white">
                      Discount Active
                    </span>
                  )}
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-purple">
                    Template {tpl.template} • {ui.category}
                  </span>
                  <h3 className="font-bold text-slate-900 text-base leading-snug">{ui.name}</h3>
                  
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-slate-500">Price:</span>
                    <span className="font-bold text-slate-900">
                      {tpl.has_discount && <span className="text-xs line-through text-slate-400 mr-2">${tpl.price}</span>}
                      ${tpl.final_price}
                    </span>
                  </div>
                </div>

                <div className="pt-3 flex gap-2">
                  <button
                    onClick={() => setEditingTemplate({ ...tpl })}
                    className="flex-1 py-2 rounded-xl border border-slate-200 hover:border-brand-purple text-slate-700 hover:text-brand-purple text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                  >
                    <Edit className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(tpl.id)}
                    className="py-2 px-3 rounded-xl border border-red-200 hover:bg-red-50 text-red-600 transition-colors flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / Edit Modal */}
      {activeModalData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between">
              <h3 className="font-bold text-slate-900">{isCreating ? "Create Template" : "Edit Template Pricing"}</h3>
              <button onClick={() => { setIsCreating(false); setEditingTemplate(null); }} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 text-sm">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Template Name</label>
                <select
                  required
                  value={activeModalData.template || ""}
                  onChange={(e) => setEditingTemplate({ ...activeModalData, template: Number(e.target.value) })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                >
                  <option value="" disabled>Select a Template Name</option>
                  {templateNames.map(name => (
                    <option key={name.id} value={name.id}>{name.name} (ID: {name.id})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Base Price ($)</label>
                <input
                  type="number" step="0.01" required
                  value={activeModalData.price || ""}
                  onChange={(e) => setEditingTemplate({ ...activeModalData, price: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={activeModalData.is_free || false}
                  onChange={(e) => setEditingTemplate({ ...activeModalData, is_free: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-300 text-brand-purple focus:ring-brand-purple"
                />
                <label className="font-bold text-slate-700">Is this template Free?</label>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                <input
                  type="checkbox"
                  checked={activeModalData.has_discount || false}
                  onChange={(e) => setEditingTemplate({ ...activeModalData, has_discount: e.target.checked })}
                  className="w-4 h-4 rounded border-slate-300 text-brand-purple focus:ring-brand-purple"
                />
                <label className="font-bold text-slate-700">Enable Discount?</label>
              </div>

              {activeModalData.has_discount && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Discount Price ($)</label>
                  <input
                    type="number" step="0.01" required
                    value={activeModalData.discount_price || ""}
                    onChange={(e) => setEditingTemplate({ ...activeModalData, discount_price: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                  />
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button type="button" onClick={() => { setIsCreating(false); setEditingTemplate(null); }} className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-5 py-2 font-bold bg-brand-purple text-white hover:bg-brand-purple-dark rounded-xl shadow-md disabled:opacity-50">
                  {isSaving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}