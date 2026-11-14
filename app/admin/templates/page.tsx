"use client";
import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus, Edit, Trash2, Sparkles, LayoutTemplate, Tags,
  DollarSign, Percent, ExternalLink, RefreshCw,
  CheckCircle, XCircle, FolderPlus, Layers,
  Check, ArrowRight, ShieldCheck
} from "lucide-react";
import { fetchClient } from "@/lib/apiClient";
import { useAdminToast } from "@/components/admin/AdminToastContext";
import { useAdminConfirm } from "@/components/admin/AdminConfirmContext";

// ─── Interfaces ─────────────────────────────────────────────────────────────

export interface CustomCategory {
  id: string;
  name: string;
  description?: string;
  templateNameIds: number[]; // Array of ApiTemplateName IDs assigned to this category
  createdAt: string;
}

export interface ApiTemplateName {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ApiTemplateDetail {
  id: number;
  template: number;        // references ApiTemplateName.id
  template_name: string;  // name label
  price: string;
  has_discount: boolean;
  discount_price: string;
  is_free: boolean;
  final_price: string;
  updated_at?: string;
}

// Visual asset mapping for core permanent templates
const BUILDER_VISUAL_MAP: Record<number, { image: string; builderSlug: string }> = {
  1: { image: "/landing_page/templates/template-1.png", builderSlug: "template-1" },
  2: { image: "/landing_page/templates/template-2.png", builderSlug: "template-2" },
  3: { image: "/landing_page/templates/template-3.png", builderSlug: "template-3" },
};

// Initial default categories
const DEFAULT_CATEGORIES: CustomCategory[] = [
  {
    id: "cat_corporate",
    name: "Corporate",
    description: "Tailored for business, finance, management, and executive positions",
    templateNameIds: [1, 3],
    createdAt: new Date().toISOString()
  },
  {
    id: "cat_creative",
    name: "Creative & Tech",
    description: "Designed for developers, designers, product managers, and digital creatives",
    templateNameIds: [2],
    createdAt: new Date().toISOString()
  },
  {
    id: "cat_simple",
    name: "Simple / ATS",
    description: "Ultra-clean single column structures for strict ATS screening systems",
    templateNameIds: [1],
    createdAt: new Date().toISOString()
  }
];

const CATEGORY_STORAGE_KEY = "aynemra_custom_categories";

export default function AdminManageTemplatesPage() {
  const { toast } = useAdminToast();
  const { confirm } = useAdminConfirm();

  // Active view tab
  const [activeTab, setActiveTab] = useState<"pricing" | "categories" | "names">("pricing");

  // State
  const [categories, setCategories] = useState<CustomCategory[]>([]);
  const [names, setNames] = useState<ApiTemplateName[]>([]);
  const [details, setDetails] = useState<ApiTemplateDetail[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Category Modal
  const [catModal, setCatModal] = useState<{
    open: boolean;
    data: Partial<CustomCategory>;
  }>({
    open: false,
    data: { name: "", description: "", templateNameIds: [] }
  });

  // Template Name Modal
  const [nameModal, setNameModal] = useState<{
    open: boolean;
    data: Partial<ApiTemplateName> & { categoryId?: string };
  }>({
    open: false,
    data: { name: "", is_active: true }
  });
  const [isSavingName, setIsSavingName] = useState(false);

  // Template Detail / Pricing Modal
  const [detailModal, setDetailModal] = useState<{
    open: boolean;
    data: Partial<ApiTemplateDetail> & { categoryId?: string };
  }>({
    open: false,
    data: {
      template: undefined,
      price: "",
      has_discount: false,
      discount_price: "",
      is_free: false
    }
  });
  const [isSavingDetail, setIsSavingDetail] = useState(false);

  // ─── Local Category Storage Helpers ───────────────────────────────────────
  const loadCategoriesFromStorage = (): CustomCategory[] => {
    if (typeof window === "undefined") return DEFAULT_CATEGORIES;
    try {
      const stored = localStorage.getItem(CATEGORY_STORAGE_KEY);
      if (!stored) {
        localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(DEFAULT_CATEGORIES));
        return DEFAULT_CATEGORIES;
      }
      return JSON.parse(stored);
    } catch {
      return DEFAULT_CATEGORIES;
    }
  };

  const saveCategoriesToStorage = (cats: CustomCategory[]) => {
    setCategories(cats);
    if (typeof window !== "undefined") {
      localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(cats));
      window.dispatchEvent(new Event("admin_categories_updated"));
    }
  };

  // ─── Fetch API Data ────────────────────────────────────────────────────────
  const loadData = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    try {
      const [namesData, detailsData] = await Promise.all([
        fetchClient<ApiTemplateName[]>("product/template-names/").catch(() => []),
        fetchClient<ApiTemplateDetail[]>("product/cv-template-details/").catch(() => [])
      ]);
      setNames(namesData);
      setDetails(detailsData);
      setCategories(loadCategoriesFromStorage());
    } catch (err: any) {
      toast(err.message || "Failed to load data", "error");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ─── Category CRUD ────────────────────────────────────────────────────────
  const handleOpenCatModal = (cat?: CustomCategory) => {
    setCatModal({
      open: true,
      data: cat
        ? { ...cat, templateNameIds: [...cat.templateNameIds] }
        : { name: "", description: "", templateNameIds: [] }
    });
  };

  const handleSaveCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catModal.data.name?.trim()) {
      toast("Category name is required", "error");
      return;
    }

    const current = [...categories];
    if (catModal.data.id) {
      // Edit
      const idx = current.findIndex(c => c.id === catModal.data.id);
      if (idx !== -1) {
        current[idx] = {
          ...current[idx],
          name: catModal.data.name.trim(),
          description: catModal.data.description?.trim() || "",
          templateNameIds: catModal.data.templateNameIds || []
        };
      }
      toast(`Category "${catModal.data.name}" updated!`, "success");
    } else {
      // Create
      const newCat: CustomCategory = {
        id: `cat_${Date.now().toString(36)}`,
        name: catModal.data.name.trim(),
        description: catModal.data.description?.trim() || "",
        templateNameIds: catModal.data.templateNameIds || [],
        createdAt: new Date().toISOString()
      };
      current.push(newCat);
      toast(`Category "${newCat.name}" created!`, "success");
    }

    saveCategoriesToStorage(current);
    setCatModal({ open: false, data: {} });
  };

  const handleDeleteCategory = async (catId: string, name: string) => {
    if (categories.length <= 1) {
      toast("You must have at least one category.", "error");
      return;
    }
    const ok = await confirm({
      title: "Delete Category",
      message: `Are you sure you want to delete category "${name}"? Templates inside will remain unaffected.`,
      confirmText: "Delete Category",
      isDestructive: true
    });
    if (!ok) return;
    const filtered = categories.filter(c => c.id !== catId);
    saveCategoriesToStorage(filtered);
    toast(`Category "${name}" removed`, "success");
  };

  // Toggle template assignment inside category modal
  const handleToggleNameInCategory = (nameId: number) => {
    const list = catModal.data.templateNameIds || [];
    const exists = list.includes(nameId);
    setCatModal(prev => ({
      ...prev,
      data: {
        ...prev.data,
        templateNameIds: exists ? list.filter(id => id !== nameId) : [...list, nameId]
      }
    }));
  };

  // ─── Template Name CRUD ───────────────────────────────────────────────────
  const handleOpenNameModal = async (item?: ApiTemplateName) => {
    const assignedCat = categories.find(c => item && c.templateNameIds.includes(item.id));
    
    // If opening an existing item, fetch the individual detail via GET /product/template-names/{id}/
    let freshData = item ? { ...item } : { name: "", is_active: true };
    if (item?.id) {
      try {
        const fetched = await fetchClient<ApiTemplateName>(`product/template-names/${item.id}/`);
        if (fetched) {
          freshData = fetched;
        }
      } catch (e) {
        console.warn("Could not fetch individual template name, using table data", e);
      }
    }

    setNameModal({
      open: true,
      data: {
        ...freshData,
        categoryId: assignedCat?.id ?? categories[0]?.id
      }
    });
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameModal.data.name?.trim()) return;

    setIsSavingName(true);
    const { id, name, categoryId } = nameModal.data;
    const isEdit = !!id;

    try {
      const res = await fetchClient<ApiTemplateName>(
        isEdit ? `product/template-names/${id}/` : "product/template-names/",
        {
          method: isEdit ? "PATCH" : "POST",
          body: JSON.stringify({ name: name?.trim() })
        }
      );

      const targetId = isEdit ? id : res?.id;

      // Also assign to chosen category if selected
      if (categoryId && targetId) {
        const updatedCats = categories.map(c => {
          if (c.id === categoryId) {
            return {
              ...c,
              templateNameIds: Array.from(new Set([...c.templateNameIds, targetId]))
            };
          } else {
            // Remove from other categories to keep it organized (or keep multi if preferred)
            return {
              ...c,
              templateNameIds: c.templateNameIds.filter(tid => tid !== targetId)
            };
          }
        });
        saveCategoriesToStorage(updatedCats);
      }

      toast(`Template name "${name}" ${isEdit ? "updated" : "created"}!`, "success");
      setNameModal({ open: false, data: {} });
      loadData(true);
    } catch (err: any) {
      toast(err.message || "Failed to save template name", "error");
    } finally {
      setIsSavingName(false);
    }
  };

  const handleDeleteName = async (item: ApiTemplateName) => {
    const inUse = details.some(d => d.template === item.id);
    if (inUse) {
      toast(`Cannot delete "${item.name}" — it has active pricing details assigned. Remove the pricing detail first.`, "error");
      return;
    }
    const ok = await confirm({
      title: "Delete Template Name",
      message: `Delete template name "${item.name}"? This cannot be undone.`,
      confirmText: "Delete Name",
      isDestructive: true
    });
    if (!ok) return;

    try {
      await fetchClient(`product/template-names/${item.id}/`, { method: "DELETE" });
      // Remove from local categories
      const updatedCats = categories.map(c => ({
        ...c,
        templateNameIds: c.templateNameIds.filter(id => id !== item.id)
      }));
      saveCategoriesToStorage(updatedCats);

      toast(`"${item.name}" deleted`, "success");
      loadData(true);
    } catch (err: any) {
      toast(err.message || "Failed to delete", "error");
    }
  };

  // ─── Template Pricing Detail CRUD ─────────────────────────────────────────
  const handleOpenDetailModal = async (item?: ApiTemplateDetail) => {
    const assignedCat = categories.find(c => item && c.templateNameIds.includes(item.template));

    // If opening an existing item, fetch the individual detail via GET /product/cv-template-details/{id}/
    let freshData = item ? { ...item } : null;
    if (item?.id) {
      try {
        const fetched = await fetchClient<ApiTemplateDetail>(`product/cv-template-details/${item.id}/`);
        if (fetched) {
          freshData = fetched;
        }
      } catch (e) {
        console.warn("Could not fetch individual cv-template-detail, using list data", e);
      }
    }

    setDetailModal({
      open: true,
      data: freshData
        ? { ...freshData, categoryId: assignedCat?.id }
        : {
            template: names[0]?.id,
            price: "9.99",
            has_discount: false,
            discount_price: "4.99",
            is_free: false,
            categoryId: categories[0]?.id
          }
    });
  };

  const handleSaveDetail = async (e: React.FormEvent) => {
    e.preventDefault();
    const { id, template, price, has_discount, discount_price, is_free, categoryId } = detailModal.data;
    const isEdit = !!id;

    if (!template) {
      toast("Please select a template name", "error");
      return;
    }

    setIsSavingDetail(true);
    try {
      await fetchClient(
        isEdit ? `product/cv-template-details/${id}/` : "product/cv-template-details/",
        {
          method: isEdit ? "PATCH" : "POST",
          body: JSON.stringify({
            template: Number(template),
            price: price || "0.00",
            has_discount: !!has_discount,
            discount_price: has_discount ? (discount_price || "0.00") : "0.00",
            is_free: !!is_free
          })
        }
      );

      // If category was chosen, ensure template is tagged in that category
      if (categoryId && template) {
        const updatedCats = categories.map(c => {
          if (c.id === categoryId) {
            return {
              ...c,
              templateNameIds: Array.from(new Set([...c.templateNameIds, Number(template)]))
            };
          }
          return c;
        });
        saveCategoriesToStorage(updatedCats);
      }

      toast(`Template pricing ${isEdit ? "updated" : "created"} successfully!`, "success");
      setDetailModal({ open: false, data: {} });
      loadData(true);
    } catch (err: any) {
      toast(err.message || "Failed to save pricing", "error");
    } finally {
      setIsSavingDetail(false);
    }
  };

  const handleDeleteDetail = async (tpl: ApiTemplateDetail) => {
    // Protect the permanent 3 templates
    if (tpl.template <= 3) {
      toast("The 3 core builder templates are permanent and cannot be deleted. You can edit their pricing.", "error");
      return;
    }
    const ok = await confirm({
      title: "Delete Template Pricing",
      message: `Delete template pricing for Template #${tpl.template}? This cannot be undone.`,
      confirmText: "Delete Pricing",
      isDestructive: true
    });
    if (!ok) return;

    try {
      await fetchClient(`product/cv-template-details/${tpl.id}/`, { method: "DELETE" });
      toast("Template pricing deleted", "success");
      loadData(true);
    } catch (err: any) {
      toast(err.message || "Failed to delete", "error");
    }
  };

  // ─── Helpers ──────────────────────────────────────────────────────────────
  const getNameLabel = (templateId: number) => {
    const found = names.find(n => n.id === templateId);
    return found ? found.name : `Template #${templateId}`;
  };

  const getCategoryForTemplate = (templateId: number): string => {
    const found = categories.find(c => c.templateNameIds.includes(templateId));
    return found ? found.name : "Uncategorized";
  };

  const getVisual = (templateId: number) => {
    return BUILDER_VISUAL_MAP[templateId] || {
      image: "/landing_page/templates/template-1.png",
      builderSlug: `template-${templateId}`
    };
  };

  // Calculate discount percentage helper
  const calcDiscountPercent = (base: string, discount: string): number => {
    const b = parseFloat(base) || 0;
    const d = parseFloat(discount) || 0;
    if (b <= 0 || d >= b) return 0;
    return Math.round(((b - d) / b) * 100);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-12">
      {/* ── Page Header ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-heading flex items-center gap-2.5">
            <LayoutTemplate className="w-6 h-6 text-brand-purple" />
            Template & Pricing Manager
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Create categories, assign multiple template names, configure pricing, and control discounts for user & builder experiences.
          </p>
        </div>

        {/* ── Top-Right Action Buttons ── */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Refresh */}
          <button
            onClick={() => loadData(true)}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 transition-colors disabled:opacity-50"
            title="Refresh from server"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-brand-purple" : ""}`} />
          </button>

          {/* Create Category Button */}
          <button
            onClick={() => handleOpenCatModal()}
            className="px-3.5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-brand-purple text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-xs"
          >
            <FolderPlus className="w-4 h-4 text-brand-purple" />
            Create Category
          </button>

          {/* Add Template Name Button */}
          <button
            onClick={() => handleOpenNameModal()}
            className="px-3.5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 hover:border-brand-purple text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-xs"
          >
            <Tags className="w-4 h-4 text-brand-purple" />
            Add Template Name
          </button>

          {/* Manage Pricing / Discounts Button */}
          <button
            onClick={() => handleOpenDetailModal()}
            disabled={names.length === 0}
            className="px-4 py-2.5 bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-sm disabled:opacity-50"
          >
            <DollarSign className="w-4 h-4" />
            Manage Pricing & Discounts
          </button>
        </div>
      </div>

      {/* ── Top Level Tabs ── */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-px">
        <button
          onClick={() => setActiveTab("pricing")}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === "pricing"
              ? "border-brand-purple text-brand-purple bg-brand-purple/5 rounded-t-xl"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <DollarSign className="w-4 h-4" />
          Template Pricing Details ({details.length})
        </button>

        <button
          onClick={() => setActiveTab("categories")}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === "categories"
              ? "border-brand-purple text-brand-purple bg-brand-purple/5 rounded-t-xl"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <FolderPlus className="w-4 h-4" />
          Categories ({categories.length})
        </button>

        <button
          onClick={() => setActiveTab("names")}
          className={`flex items-center gap-2 px-5 py-3 text-sm font-bold border-b-2 transition-all ${
            activeTab === "names"
              ? "border-brand-purple text-brand-purple bg-brand-purple/5 rounded-t-xl"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Tags className="w-4 h-4" />
          Template Names ({names.length})
        </button>
      </div>

      {/* ════════════════════════════════════════════════════════════
          TAB 1: TEMPLATE PRICING DETAILS (CRUD + DISCOUNTS)
      ════════════════════════════════════════════════════════════ */}
      {activeTab === "pricing" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Active Templates on Store & Builder</h3>
              <p className="text-xs text-slate-500">Configure prices, sale badges, discounts, and free tiers.</p>
            </div>
            <button
              onClick={() => handleOpenDetailModal()}
              disabled={names.length === 0}
              className="px-4 py-2.5 bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-2 shadow-sm disabled:opacity-50"
            >
              <Plus className="w-4 h-4" /> Assign New Template Pricing
            </button>
          </div>

          {isLoading ? (
            <div className="py-20 text-center text-slate-400">Loading templates...</div>
          ) : details.length === 0 ? (
            <div className="py-16 text-center bg-slate-50 border border-slate-200 border-dashed rounded-2xl text-slate-500">
              No template pricing details found. Click &quot;Assign New Template Pricing&quot; to add one.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {details.map((tpl) => {
                const visual = getVisual(tpl.template);
                const nameLabel = getNameLabel(tpl.template);
                const catLabel = getCategoryForTemplate(tpl.template);
                const isPermanent = tpl.template <= 3;
                const basePriceNum = parseFloat(tpl.price) || 0;
                const finalPriceNum = parseFloat(tpl.final_price) || 0;
                const discountPercent = tpl.has_discount ? calcDiscountPercent(tpl.price, tpl.discount_price) : 0;

                return (
                  <div
                    key={tpl.id}
                    className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
                  >
                    {/* Thumbnail View */}
                    <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden border-b border-slate-100">
                      <Image
                        src={visual.image}
                        alt={nameLabel}
                        fill
                        className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                        unoptimized
                      />

                      {/* Badges Overlay */}
                      <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs ${
                            tpl.is_free ? "bg-emerald-600 text-white" : "bg-brand-purple text-white"
                          }`}
                        >
                          {tpl.is_free ? "Free Tier" : "Paid Tier"}
                        </span>

                        {tpl.has_discount && !tpl.is_free && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shadow-xs bg-rose-600 text-white flex items-center gap-1">
                            <Percent className="w-2.5 h-2.5" />
                            {discountPercent > 0 ? `${discountPercent}% OFF` : "Discount Active"}
                          </span>
                        )}

                        {isPermanent && (
                          <span className="text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-900/80 text-white shadow-xs backdrop-blur-xs flex items-center gap-1">
                            <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" /> Core Permanent
                          </span>
                        )}
                      </div>

                      {/* Builder Launch Button */}
                      <div className="absolute top-3 right-3 z-10">
                        <Link
                          href={`/builder/${visual.builderSlug}`}
                          target="_blank"
                          className="p-2 bg-white/95 hover:bg-white rounded-xl text-slate-700 hover:text-brand-purple transition-all shadow-sm flex items-center justify-center"
                          title="Open in Builder Canvas"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </div>

                    {/* Details Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-brand-purple bg-brand-purple/10 px-2 py-0.5 rounded-md">
                            Category: {catLabel}
                          </span>
                          <span className="text-[11px] font-mono text-slate-400">ID: {tpl.template}</span>
                        </div>

                        <h4 className="font-extrabold text-slate-900 text-base leading-snug">{nameLabel}</h4>

                        {/* Pricing details */}
                        <div className="mt-4 p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                          <span className="text-xs text-slate-500 font-semibold">User Price:</span>
                          <div className="text-right">
                            {tpl.is_free ? (
                              <span className="font-black text-emerald-600 text-base">FREE</span>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                {tpl.has_discount && (
                                  <span className="text-xs text-slate-400 line-through font-bold">
                                    ${basePriceNum.toFixed(2)}
                                  </span>
                                )}
                                <span className="font-black text-slate-900 text-base">
                                  ${finalPriceNum.toFixed(2)}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Action buttons */}
                      <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                        <button
                          onClick={() => handleOpenDetailModal(tpl)}
                          className="flex-1 py-2 px-3 rounded-xl border border-slate-200 hover:border-brand-purple hover:bg-brand-purple/5 text-slate-700 hover:text-brand-purple text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                        >
                          <Edit className="w-3.5 h-3.5" /> Edit Pricing & Discount
                        </button>
                        <button
                          onClick={() => handleDeleteDetail(tpl)}
                          disabled={isPermanent}
                          className="p-2 rounded-xl border border-red-200 hover:bg-red-50 text-red-500 disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                          title={isPermanent ? "Core permanent templates cannot be deleted" : "Delete"}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          TAB 2: CATEGORIES (CRUD + ASSIGN MULTIPLE NAMES)
      ════════════════════════════════════════════════════════════ */}
      {activeTab === "categories" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Categories Organization</h3>
              <p className="text-xs text-slate-500">
                Group templates by domain (e.g. Corporate, Creative, Simple, ATS). Each category holds multiple template names.
              </p>
            </div>
            <button
              onClick={() => handleOpenCatModal()}
              className="px-4 py-2.5 bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-2 shadow-sm"
            >
              <FolderPlus className="w-4 h-4" /> Create New Category
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => {
              const assignedNames = names.filter(n => cat.templateNameIds.includes(n.id));

              return (
                <div
                  key={cat.id}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4 hover:border-slate-300 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-brand-purple/10 flex items-center justify-center text-brand-purple">
                          <Layers className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-extrabold text-slate-900 text-base">{cat.name}</h4>
                          <span className="text-[11px] text-slate-400 font-medium">
                            {assignedNames.length} Assigned Name{assignedNames.length !== 1 ? "s" : ""}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenCatModal(cat)}
                          className="p-1.5 text-slate-400 hover:text-brand-purple hover:bg-slate-100 rounded-lg transition-colors"
                          title="Edit Category & Assigned Names"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Category"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {cat.description && (
                      <p className="text-xs text-slate-500 leading-relaxed pt-1">{cat.description}</p>
                    )}
                  </div>

                  {/* Assigned Names Pills */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
                      Assigned Template Names:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {assignedNames.length === 0 ? (
                        <span className="text-xs text-slate-400 italic">None assigned yet</span>
                      ) : (
                        assignedNames.map(n => (
                          <span
                            key={n.id}
                            className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200"
                          >
                            <span className="w-1.5 h-1.5 rounded-full bg-brand-purple"></span>
                            {n.name}
                          </span>
                        ))
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenCatModal(cat)}
                    className="w-full py-2 text-xs font-bold text-brand-purple hover:bg-brand-purple/5 border border-brand-purple/20 rounded-xl transition-colors flex items-center justify-center gap-1"
                  >
                    Manage Assigned Names <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          TAB 3: TEMPLATE NAMES (CRUD + SYNCED WITH API)
      ════════════════════════════════════════════════════════════ */}
      {activeTab === "names" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Template Names Registry</h3>
              <p className="text-xs text-slate-500">
                Create new template names and categorize them. These are sent to <code className="text-brand-purple">/product/template-names/</code>.
              </p>
            </div>
            <button
              onClick={() => handleOpenNameModal()}
              className="px-4 py-2.5 bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-2 shadow-sm"
            >
              <Plus className="w-4 h-4" /> Add Template Name
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">ID</th>
                  <th className="px-5 py-3.5">Template Name</th>
                  <th className="px-5 py-3.5">Assigned Category</th>
                  <th className="px-5 py-3.5">Slug</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {names.map((item) => {
                  const assignedCat = categories.find(c => c.templateNameIds.includes(item.id));
                  const isCore = item.id <= 3;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-400">{item.id}</td>
                      <td className="px-5 py-3.5 font-bold text-slate-900">
                        <div className="flex items-center gap-2">
                          <Tags className="w-4 h-4 text-brand-purple shrink-0" />
                          <span>{item.name}</span>
                          {isCore && (
                            <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
                              Core
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        {assignedCat ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-md bg-purple-50 text-brand-purple border border-purple-200/60">
                            <Layers className="w-3 h-3" />
                            {assignedCat.name}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Unassigned</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-slate-400 max-w-[150px] truncate">
                        {item.slug || "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        {item.is_active ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full">
                            <CheckCircle className="w-3 h-3" /> Active
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
                            <XCircle className="w-3 h-3" /> Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => handleOpenNameModal(item)}
                            className="p-2 text-slate-400 hover:text-brand-purple hover:bg-slate-100 rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteName(item)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          MODAL: CREATE / EDIT CATEGORY + MULTI-NAME ASSIGNMENT
      ════════════════════════════════════════════════════════════ */}
      {catModal.open && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-brand-purple" />
                <h3 className="font-bold text-slate-900">
                  {catModal.data.id ? "Edit Category & Names" : "Create New Category"}
                </h3>
              </div>
              <button
                onClick={() => setCatModal({ open: false, data: {} })}
                className="text-slate-400 hover:text-slate-700 text-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="p-6 space-y-4 text-sm">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Modern, Corporate, ATS-Optimized"
                  value={catModal.data.name || ""}
                  onChange={(e) => setCatModal(prev => ({ ...prev, data: { ...prev.data, name: e.target.value } }))}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Description (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="Brief description of who this category is suited for..."
                  value={catModal.data.description || ""}
                  onChange={(e) => setCatModal(prev => ({ ...prev, data: { ...prev.data, description: e.target.value } }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-900 text-xs"
                />
              </div>

              {/* Multi-Name Selection Checklist */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Assign Template Names ({catModal.data.templateNameIds?.length || 0} selected)
                </label>
                <p className="text-xs text-slate-400 mb-2">Check each template name that belongs in this category:</p>

                <div className="max-h-48 overflow-y-auto space-y-1.5 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  {names.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No template names available.</p>
                  ) : (
                    names.map((n) => {
                      const isChecked = catModal.data.templateNameIds?.includes(n.id);
                      return (
                        <div
                          key={n.id}
                          onClick={() => handleToggleNameInCategory(n.id)}
                          className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${
                            isChecked
                              ? "bg-purple-100/70 border border-brand-purple/30 text-brand-purple font-bold"
                              : "hover:bg-slate-100 text-slate-700"
                          }`}
                        >
                          <span className="text-xs">{n.name} (ID: {n.id})</span>
                          <div
                            className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                              isChecked
                                ? "bg-brand-purple border-brand-purple text-white"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCatModal({ open: false, data: {} })}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold bg-brand-purple text-white hover:bg-brand-purple-dark rounded-xl shadow-md"
                >
                  {catModal.data.id ? "Update Category" : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          MODAL: CREATE / EDIT TEMPLATE NAME + CATEGORY ASSIGN
      ════════════════════════════════════════════════════════════ */}
      {nameModal.open && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900">
                {nameModal.data.id ? "Edit Template Name" : "Add New Template Name"}
              </h3>
              <button onClick={() => setNameModal({ open: false, data: {} })} className="text-slate-400 hover:text-slate-700 text-lg">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveName} className="p-6 space-y-4 text-sm">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Template Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Modern Minimalist"
                  value={nameModal.data.name || ""}
                  onChange={(e) => setNameModal(prev => ({ ...prev, data: { ...prev.data, name: e.target.value } }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Assign to Category</label>
                <select
                  value={nameModal.data.categoryId || ""}
                  onChange={(e) => setNameModal(prev => ({ ...prev, data: { ...prev.data, categoryId: e.target.value } }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-900 text-xs"
                >
                  <option value="">Uncategorized</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setNameModal({ open: false, data: {} })}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingName}
                  className="px-5 py-2 font-bold bg-brand-purple text-white hover:bg-brand-purple-dark rounded-xl shadow-md disabled:opacity-50"
                >
                  {isSavingName ? "Saving..." : nameModal.data.id ? "Update" : "Save Name"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          MODAL: PRICING & FULL DISCOUNT OPTIONS
      ════════════════════════════════════════════════════════════ */}
      {detailModal.open && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-brand-purple" />
                <h3 className="font-bold text-slate-900">
                  {detailModal.data.id ? "Edit Pricing & Discounts" : "Configure Template Pricing"}
                </h3>
              </div>
              <button onClick={() => setDetailModal({ open: false, data: {} })} className="text-slate-400 hover:text-slate-700 text-lg">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveDetail} className="p-6 space-y-4 text-sm">
              {/* Select Template Name */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Select Template Name <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={detailModal.data.template ?? ""}
                  onChange={(e) => setDetailModal(prev => ({ ...prev, data: { ...prev.data, template: Number(e.target.value) } }))}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-900"
                >
                  <option value="" disabled>Choose a template...</option>
                  {names.map(n => (
                    <option key={n.id} value={n.id}>{n.name} (ID: {n.id})</option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  IDs 1, 2, and 3 correspond directly to the 3 permanent built-in templates.
                </p>
              </div>

              {/* Free Tier Option */}
              <div className="flex items-center justify-between p-3.5 bg-emerald-50 border border-emerald-200/60 rounded-xl">
                <div>
                  <p className="font-bold text-slate-800 text-sm">Free Template</p>
                  <p className="text-xs text-slate-500">Allow users to export and use without charge</p>
                </div>
                <button
                  type="button"
                  onClick={() => setDetailModal(prev => ({ ...prev, data: { ...prev.data, is_free: !prev.data.is_free } }))}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    detailModal.data.is_free ? "bg-emerald-500" : "bg-slate-200"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      detailModal.data.is_free ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </div>

              {/* Base Price */}
              {!detailModal.data.is_free && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Standard Base Price ($ USD) <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required={!detailModal.data.is_free}
                      placeholder="9.99"
                      value={detailModal.data.price || ""}
                      onChange={(e) => setDetailModal(prev => ({ ...prev, data: { ...prev.data, price: e.target.value } }))}
                      className="w-full pl-7 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-900 font-mono"
                    />
                  </div>
                </div>
              )}

              {/* Discount Section */}
              {!detailModal.data.is_free && (
                <div className="space-y-3 p-3.5 bg-orange-50/60 border border-orange-200/70 rounded-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                        <Percent className="w-3.5 h-3.5 text-orange-600" />
                        Enable Promotional Discount
                      </p>
                      <p className="text-xs text-slate-500">Show a crossed-out original price & sale badge</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailModal(prev => ({ ...prev, data: { ...prev.data, has_discount: !prev.data.has_discount } }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        detailModal.data.has_discount ? "bg-orange-500" : "bg-slate-200"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          detailModal.data.has_discount ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  {detailModal.data.has_discount && (
                    <div className="pt-2 border-t border-orange-200/60">
                      <label className="block font-bold text-slate-700 mb-1">
                        Discounted Sale Price ($ USD) <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          required
                          placeholder="4.99"
                          value={detailModal.data.discount_price || ""}
                          onChange={(e) => setDetailModal(prev => ({ ...prev, data: { ...prev.data, discount_price: e.target.value } }))}
                          className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-900 font-mono"
                        />
                      </div>

                      {detailModal.data.price && detailModal.data.discount_price && (
                        <p className="text-xs text-emerald-700 font-bold mt-1.5 flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          Users save: {calcDiscountPercent(detailModal.data.price, detailModal.data.discount_price)}% OFF!
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDetailModal({ open: false, data: {} })}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSavingDetail}
                  className="px-5 py-2 font-bold bg-brand-purple text-white hover:bg-brand-purple-dark rounded-xl shadow-md disabled:opacity-50"
                >
                  {isSavingDetail ? "Saving..." : "Save Pricing Configuration"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
