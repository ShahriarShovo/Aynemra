"use client";
import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  LayoutTemplate,
  CheckCircle,
  XCircle,
  RotateCcw,
  Edit,
  Plus,
  ExternalLink,
  Star,
  Sparkles,
  Search,
  Check,
  Globe,
  Eye,
  FileText,
  FolderPlus,
  Tags,
  Percent,
  RefreshCw,
  Layers,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Trash2,
  Filter
} from "lucide-react";
import {
  adminStore,
  TemplateItem,
  Transaction,
  CurrencyCode,
  REGIONAL_CURRENCIES,
  formatRegionalPrice
} from "@/lib/admin-store";
import { fetchClient } from "@/lib/apiClient";
import { useAdminToast } from "@/components/admin/AdminToastContext";

// Live Preview Modals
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

// ─── Interfaces ─────────────────────────────────────────────────────────────
export interface CustomCategory {
  id: string;
  name: string;
  description?: string;
  templateNameIds: number[];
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
  template: number;
  template_name: string;
  price: string;
  has_discount: boolean;
  discount_price: string;
  is_free: boolean;
  final_price: string;
  updated_at?: string;
}

const BUILDER_VISUAL_MAP: Record<number, { image: string; builderSlug: string }> = {
  1: { image: "/landing_page/templates/template-1.png", builderSlug: "template-1" },
  2: { image: "/landing_page/templates/template-2.png", builderSlug: "template-2" },
  3: { image: "/landing_page/templates/template-3.png", builderSlug: "template-3" },
};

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

export default function AdminModernDashboardPage() {
  const { toast } = useAdminToast();

  // ── Regional Currency & Local Store state ──
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [templates, setTemplates] = useState<TemplateItem[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Paywall pricing state
  const [paywallConfig, setPaywallConfig] = useState({
    baseUsd: 2.99,
    promoUsd: 1.99,
    promoActive: true
  });

  // ── API Template State (Real Backend Sync) ──
  const [categories, setCategories] = useState<CustomCategory[]>([]);
  const [apiNames, setApiNames] = useState<ApiTemplateName[]>([]);
  const [apiDetails, setApiDetails] = useState<ApiTemplateDetail[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // ── Modals state ──
  const [previewTemplateId, setPreviewTemplateId] = useState<number | null>(null);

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

  // Template Detail / Pricing & Discount Modal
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

  // Categories Manager Modal (To see & manage all categories in one view)
  const [isCategoriesManagerOpen, setIsCategoriesManagerOpen] = useState(false);

  // Custom Confirmation Modal state
  const [confirmModal, setConfirmModal] = useState<{
    open: boolean;
    title: string;
    message: string;
    confirmText?: string;
    isDestructive?: boolean;
    onConfirm: () => void | Promise<void>;
  }>({
    open: false,
    title: "",
    message: "",
    onConfirm: () => {}
  });

  // ── Local Storage for Categories ──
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

  // ── Load Real API Template Data ──
  const loadApiData = useCallback(async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const [namesData, detailsData] = await Promise.all([
        fetchClient<ApiTemplateName[]>("product/template-names/").catch(() => []),
        fetchClient<ApiTemplateDetail[]>("product/cv-template-details/").catch(() => [])
      ]);
      setApiNames(namesData);
      setApiDetails(detailsData);
      setCategories(loadCategoriesFromStorage());
    } catch (err: any) {
      console.warn("API load error", err);
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const loadData = () => {
    setCurrency(adminStore.getActiveCurrency());
    setTemplates(adminStore.getTemplates());
    setTransactions(adminStore.getTransactions());
    setPaywallConfig(adminStore.getDownloadPrice());
  };

  useEffect(() => {
    loadData();
    loadApiData(true);
    window.addEventListener("admin_store_updated", loadData);
    return () => window.removeEventListener("admin_store_updated", loadData);
  }, [loadApiData]);

  const currencyConf = REGIONAL_CURRENCIES[currency] || REGIONAL_CURRENCIES.USD;

  // ── Template Status & Tier Toggles ──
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
        `"${name}" access tier set to ${updated.isPremium ? "Pro Only" : "Free Tier"}`,
        "success"
      );
    }
  };

  // Paywall Pricing Save
  const handleSavePricing = (e: React.FormEvent) => {
    e.preventDefault();
    adminStore.setDownloadPrice(paywallConfig);
    toast(`Updated paywall pricing! Base: $${paywallConfig.baseUsd}, Promo: $${paywallConfig.promoUsd}`, "success");
  };

  const handleRefund = (id: string, invoice: string, amount: number) => {
    setConfirmModal({
      open: true,
      title: "Process Refund",
      message: `Are you sure you want to issue a full refund for invoice ${invoice}? This action cannot be reversed.`,
      confirmText: "Issue Refund",
      isDestructive: true,
      onConfirm: () => {
        adminStore.refundTransaction(id);
        toast(`Refund processed for ${invoice}`, "info");
      }
    });
  };

  // ── Category Modal Handlers ──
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
      const idx = current.findIndex(c => c.id === catModal.data.id);
      if (idx !== -1) {
        current[idx] = {
          ...current[idx],
          name: catModal.data.name.trim(),
          description: catModal.data.description?.trim() || "",
          templateNameIds: catModal.data.templateNameIds || []
        };
      }
      toast(`Category "${catModal.data.name}" updated! Note: Category endpoints are pending backend API creation.`, "info");
    } else {
      const newCat: CustomCategory = {
        id: `cat_${Date.now().toString(36)}`,
        name: catModal.data.name.trim(),
        description: catModal.data.description?.trim() || "",
        templateNameIds: catModal.data.templateNameIds || [],
        createdAt: new Date().toISOString()
      };
      current.push(newCat);
      toast(`Category "${newCat.name}" created! Note: Backend API for categories (/product/categories/) is pending.`, "info");
    }

    saveCategoriesToStorage(current);
    setCatModal({ open: false, data: {} });
  };

  const handleDeleteCategory = (catId: string, name: string) => {
    if (categories.length <= 1) {
      toast("You must have at least one category.", "error");
      return;
    }
    setConfirmModal({
      open: true,
      title: "Delete Category",
      message: `Delete category "${name}"? Templates inside will remain safe.`,
      confirmText: "Delete Category",
      isDestructive: true,
      onConfirm: () => {
        const filtered = categories.filter(c => c.id !== catId);
        saveCategoriesToStorage(filtered);
        toast(`Category "${name}" removed. Note: Backend API for categories is pending.`, "info");
      }
    });
  };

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

  // ── Template Name Modal Handlers ──
  const handleOpenNameModal = async (item?: ApiTemplateName) => {
    const assignedCat = categories.find(c => item && c.templateNameIds.includes(item.id));
    let freshData = item ? { ...item } : { name: "", is_active: true };
    if (item?.id) {
      try {
        const fetched = await fetchClient<ApiTemplateName>(`product/template-names/${item.id}/`);
        if (fetched) freshData = fetched;
      } catch (e) {
        console.warn("Could not fetch individual template name", e);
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
      if (categoryId && targetId) {
        const updatedCats = categories.map(c => {
          if (c.id === categoryId) {
            return {
              ...c,
              templateNameIds: Array.from(new Set([...c.templateNameIds, targetId]))
            };
          }
          return {
            ...c,
            templateNameIds: c.templateNameIds.filter(tid => tid !== targetId)
          };
        });
        saveCategoriesToStorage(updatedCats);
      }

      toast(`Template name "${name}" ${isEdit ? "updated" : "created"}!`, "success");
      setNameModal({ open: false, data: {} });
      loadApiData(true);
    } catch (err: any) {
      toast(err.message || "Failed to save template name", "error");
    } finally {
      setIsSavingName(false);
    }
  };

  const handleDeleteName = (nameId: number, nameTitle?: string) => {
    // Check if this template name is linked to active pricing details
    const inUse = apiDetails.some(d => d.template === nameId);
    if (inUse) {
      toast(`Cannot delete "${nameTitle || `ID #${nameId}`}" — it has active pricing details assigned. Remove or reassign the pricing detail first.`, "error");
      return;
    }

    setConfirmModal({
      open: true,
      title: "Delete Template Name",
      message: `Delete template name "${nameTitle || `ID #${nameId}`}" (ID: ${nameId})? This cannot be undone.`,
      confirmText: "Delete Name",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await fetchClient(`product/template-names/${nameId}/`, { method: "DELETE" });
          // Remove from local categories
          const updatedCats = categories.map(c => ({
            ...c,
            templateNameIds: c.templateNameIds.filter(id => id !== nameId)
          }));
          saveCategoriesToStorage(updatedCats);

          toast(`Template name deleted successfully`, "success");
          setNameModal({ open: false, data: {} });
          loadApiData(true);
        } catch (err: any) {
          toast(err.message || "Failed to delete template name", "error");
        }
      }
    });
  };

  const handleDeleteDetail = (detailId: number, templateNum?: number) => {
    // Protect core permanent templates
    if (templateNum && templateNum <= 3) {
      toast("The 3 core builder templates are permanent and cannot be deleted. You can edit their pricing.", "error");
      return;
    }

    setConfirmModal({
      open: true,
      title: "Delete Pricing Detail",
      message: `Delete template pricing detail (ID: ${detailId})? This cannot be undone.`,
      confirmText: "Delete Pricing",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await fetchClient(`product/cv-template-details/${detailId}/`, { method: "DELETE" });
          toast("Template pricing detail deleted successfully", "success");
          setDetailModal({ open: false, data: {} });
          loadApiData(true);
        } catch (err: any) {
          toast(err.message || "Failed to delete template pricing detail", "error");
        }
      }
    });
  };

  // ── Template Detail / Pricing & Discount Handlers ──
  const handleOpenDetailModal = async (templateId?: number) => {
    let existingDetail = apiDetails.find(d => d.template === templateId);
    let freshData = existingDetail ? { ...existingDetail } : null;

    if (existingDetail?.id) {
      try {
        const fetched = await fetchClient<ApiTemplateDetail>(`product/cv-template-details/${existingDetail.id}/`);
        if (fetched) freshData = fetched;
      } catch (e) {
        console.warn("Could not fetch detail", e);
      }
    }

    const assignedCat = categories.find(c => templateId && c.templateNameIds.includes(templateId));

    setDetailModal({
      open: true,
      data: freshData
        ? { ...freshData, categoryId: assignedCat?.id }
        : {
          template: templateId || apiNames[0]?.id || 1,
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

      toast(`Template pricing & discounts saved!`, "success");
      setDetailModal({ open: false, data: {} });
      loadApiData(true);
    } catch (err: any) {
      toast(err.message || "Failed to save pricing", "error");
    } finally {
      setIsSavingDetail(false);
    }
  };

  // ── Calculations & Helpers ──
  const calcDiscountPercent = (base: string, discount: string): number => {
    const b = parseFloat(base) || 0;
    const d = parseFloat(discount) || 0;
    if (b <= 0 || d >= b) return 0;
    return Math.round(((b - d) / b) * 100);
  };

  const getCategoryForTemplate = (templateId: number): string => {
    const found = categories.find(c => c.templateNameIds.includes(templateId));
    return found ? found.name : "Corporate";
  };

  const filteredTxns = transactions.filter((t) => {
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesSearch =
      t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const totalRevenueUsd = transactions
    .filter((t) => t.status === "succeeded")
    .reduce((sum, t) => sum + t.amount, 0);

  const completedDownloadsCount = transactions.filter(
    (t) => t.status === "succeeded"
  ).length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-12">
      {/* ── Page Header ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 font-heading break-words">
            Admin Dashboard & Templates Center
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage everything in one page: Create categories, assign template names, set discounts, and control live pricing via modals.
          </p>
        </div>

        {/* ── Action Buttons (Modal Triggers at Top-Right) ── */}
        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          {/* Refresh */}
          <button
            onClick={() => { loadData(); loadApiData(true); }}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors disabled:opacity-50 shadow-xs shrink-0"
            title="Refresh data"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-brand-purple" : ""}`} />
          </button>

          {/* Create Category Modal */}
          <button
            onClick={() => handleOpenCatModal()}
            className="px-3.5 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 hover:border-brand-purple text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-xs whitespace-nowrap"
          >
            <FolderPlus className="w-4 h-4 text-brand-purple shrink-0" />
            Create Category
          </button>

          {/* Add Template Name Modal */}
          <button
            onClick={() => handleOpenNameModal()}
            className="px-3.5 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 hover:border-brand-purple text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-xs whitespace-nowrap"
          >
            <Tags className="w-4 h-4 text-brand-purple shrink-0" />
            Add Template Name
          </button>

          {/* Manage Pricing & Discounts Modal */}
          <button
            onClick={() => handleOpenDetailModal()}
            className="px-4 py-2.5 bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-sm whitespace-nowrap"
          >
            <DollarSign className="w-4 h-4 shrink-0" />
            Manage Pricing & Discounts
          </button>
        </div>
      </div>

      {/* ── Regional KPI Cards ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-full">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Revenue ({currencyConf.code})</span>
            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tracking-tight block truncate">
              {formatRegionalPrice(totalRevenueUsd, currency)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full flex items-center shrink-0">
              <TrendingUp className="w-3 h-3 mr-0.5" /> +22.4%
            </span>
            <span className="text-xs text-slate-400">vs last month</span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-full">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Paid CV Downloads</span>
            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tracking-tight block">
              {completedDownloadsCount}
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full shrink-0">
              All-Time
            </span>
            <span className="text-xs text-slate-400">Watermark-free exports</span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-full">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Core Templates</span>
            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
              <LayoutTemplate className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tracking-tight block">
              3
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full shrink-0">
              Permanent
            </span>
            <span className="text-xs text-slate-400">{categories.length} Categories active</span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-full">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Categories & Names</span>
            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tracking-tight block">
              {categories.length} <span className="text-sm font-normal text-slate-400">/ {apiNames.length} names</span>
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => setIsCategoriesManagerOpen(true)}
              className="text-xs font-bold text-brand-purple hover:underline"
            >
              View Categories List →
            </button>
          </div>
        </div>
      </div>

      {/* ── Section 1: Core Templates Grid with In-Modal Discount & Pricing Editing ── */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <LayoutTemplate className="w-5 h-5 text-brand-purple" />
              The Three Core Templates (Permanent)
            </h3>
            <p className="text-xs text-slate-500">
              Manage category assignment, prices, discounts, and preview builder renders directly.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsCategoriesManagerOpen(true)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors flex items-center gap-1.5"
            >
              <FolderPlus className="w-3.5 h-3.5 text-brand-purple" />
              <span>Manage Categories ({categories.length})</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {templates.slice(0, 3).map((tpl, index) => {
            const templateNumber = index + 1;
            const isActive = tpl.status === "active";
            const isPro = tpl.isPremium;

            // Find matching API detail if available
            const apiDetail = apiDetails.find(d => d.template === templateNumber);
            const dynamicCategory = getCategoryForTemplate(templateNumber);
            const basePrice = apiDetail?.price || (templateNumber === 1 ? "0.00" : "9.99");
            const finalPrice = apiDetail?.final_price || (templateNumber === 1 ? "0.00" : "4.99");
            const hasDiscount = apiDetail ? apiDetail.has_discount : (templateNumber !== 1);
            const isFree = apiDetail ? apiDetail.is_free : (templateNumber === 1);
            const discountPct = hasDiscount ? calcDiscountPercent(basePrice, apiDetail?.discount_price || finalPrice) : 0;

            return (
              <div
                key={tpl.id}
                className={`bg-white rounded-2xl border transition-all duration-300 flex flex-col overflow-hidden shadow-xs hover:shadow-md ${isActive ? "border-slate-200" : "border-slate-300 opacity-80"
                  }`}
              >
                {/* Thumbnail Preview */}
                <div className="relative aspect-[16/11] bg-slate-100 overflow-hidden border-b border-slate-100 group">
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
                      className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs ${isActive ? "bg-slate-900 text-white" : "bg-slate-700 text-slate-200"
                        }`}
                    >
                      {isActive ? "Active" : "Disabled"}
                    </span>

                    <span
                      className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full shadow-xs flex items-center gap-1 ${isFree
                          ? "bg-emerald-600 text-white"
                          : "bg-brand-purple text-white"
                        }`}
                    >
                      {isFree ? "Free Tier" : "Pro Paid"}
                    </span>

                    {hasDiscount && !isFree && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shadow-xs bg-rose-600 text-white flex items-center gap-1">
                        <Percent className="w-2.5 h-2.5" />
                        {discountPct > 0 ? `${discountPct}% OFF` : "Sale"}
                      </span>
                    )}
                  </div>

                  <div className="absolute top-3 right-3 z-10">
                    <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-white/95 text-slate-900 shadow-xs border border-slate-200">
                      {tpl.atsScore}% ATS
                    </span>
                  </div>

                  {/* Hover Actions */}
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
                      <ExternalLink className="w-3.5 h-3.5 text-slate-500" /> Launch in Builder
                    </Link>

                    <button
                      onClick={() => handleOpenDetailModal(templateNumber)}
                      className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Edit className="w-3.5 h-3.5 text-slate-300" /> Edit Pricing & Discount
                    </button>
                  </div>
                </div>

                {/* Content & Direct Controls */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-brand-purple bg-brand-purple/10 px-2 py-0.5 rounded-md">
                        Category: {dynamicCategory}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">Template {templateNumber}</span>
                    </div>

                    <h4 className="font-extrabold text-slate-900 text-base leading-snug">
                      {tpl.name}
                    </h4>

                    {/* Price and Discount preview */}
                    <div className="mt-3 p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-semibold">Live Price:</span>
                      <div className="text-right">
                        {isFree ? (
                          <span className="font-black text-emerald-600">FREE</span>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            {hasDiscount && (
                              <span className="text-slate-400 line-through">${parseFloat(basePrice).toFixed(2)}</span>
                            )}
                            <span className="font-black text-slate-900">${parseFloat(finalPrice).toFixed(2)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Direct Toggle Controls */}
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700">Online Status</span>
                      <button
                        onClick={() => handleToggleActive(tpl.id, tpl.name)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isActive ? "bg-brand-purple" : "bg-slate-200"
                          }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isActive ? "translate-x-6" : "translate-x-1"
                            }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700">Requires Pro Upgrade</span>
                      <button
                        onClick={() => handleTogglePremium(tpl.id, tpl.name)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isPro ? "bg-brand-purple" : "bg-slate-200"
                          }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isPro ? "translate-x-6" : "translate-x-1"
                            }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="pt-2 flex items-center gap-2">
                    <button
                      onClick={() => handleOpenDetailModal(templateNumber)}
                      className="flex-1 py-2 px-3 rounded-xl bg-purple-50 hover:bg-purple-100/70 border border-purple-200 text-brand-purple text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                    >
                      <DollarSign className="w-3.5 h-3.5" /> Edit Pricing & Discount
                    </button>

                    <button
                      onClick={() => handleOpenNameModal({ id: templateNumber, name: tpl.name, slug: tpl.slug, is_active: true })}
                      className="py-2 px-3 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-700 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                      title="Edit Category & Name"
                    >
                      <Edit className="w-3 h-3 text-slate-500" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Section 2: Regional Paywall Pricing Controller ── */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <Globe className="w-5 h-5 text-brand-purple" />
              Regional Paywall & Download Pricing Controller
            </h3>
            <p className="text-xs text-slate-500">
              Set the price users pay in the builder download modal. Prices automatically adapt across all regions.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-mono">
            <span className="text-slate-500">Active Display:</span>
            <strong className="text-brand-purple font-bold">{currencyConf.label}</strong>
          </div>
        </div>

        <form onSubmit={handleSavePricing} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Standard Download Fee (USD Base)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={paywallConfig.baseUsd}
                    onChange={(e) =>
                      setPaywallConfig({ ...paywallConfig, baseUsd: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold font-mono focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 mt-3 pt-2 border-t border-slate-200/60">
                Converts to: <strong className="text-emerald-700 font-bold">{formatRegionalPrice(paywallConfig.baseUsd, currency)}</strong> in {currencyConf.code}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Landing Promo Deal (USD Base)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">$</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={paywallConfig.promoUsd}
                    onChange={(e) =>
                      setPaywallConfig({ ...paywallConfig, promoUsd: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full pl-7 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-sm font-bold font-mono focus:outline-none focus:ring-2 focus:ring-brand-purple/20"
                  />
                </div>
              </div>
              <p className="text-[11px] text-slate-500 mt-3 pt-2 border-t border-slate-200/60">
                Converts to: <strong className="text-brand-purple font-bold">{formatRegionalPrice(paywallConfig.promoUsd, currency)}</strong> in {currencyConf.code}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-700 block mb-2">
                  Global Rate Equivalents
                </span>
                <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs">
                  <div>BDT: <strong className="font-mono text-slate-900">{formatRegionalPrice(paywallConfig.baseUsd, "BDT")}</strong></div>
                  <div>INR: <strong className="font-mono text-slate-900">{formatRegionalPrice(paywallConfig.baseUsd, "INR")}</strong></div>
                  <div>EUR: <strong className="font-mono text-slate-900">{formatRegionalPrice(paywallConfig.baseUsd, "EUR")}</strong></div>
                  <div>GBP: <strong className="font-mono text-slate-900">{formatRegionalPrice(paywallConfig.baseUsd, "GBP")}</strong></div>
                </div>
              </div>
              <p className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-200/60 font-medium">
                Auto-calculated via exchange store
              </p>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-slate-500">
              Live prices update instantly in all 3 builder download modals and SSLCommerz checkout.
            </span>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold shadow-xs transition-colors shrink-0"
            >
              Save Paywall Pricing
            </button>
          </div>
        </form>
      </div>

      {/* ── Section 3: Recent Buyer Downloads & Transaction Log ── */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-brand-purple" />
              Recent Resume Downloads & Activity Log
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Users who paid and downloaded their resumes ({currencyConf.code} display)
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search buyer or invoice..."
                className="h-9 pl-9 pr-3 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-purple"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:outline-none focus:ring-1 focus:ring-brand-purple"
            >
              <option value="all">All Statuses</option>
              <option value="succeeded">Completed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3.5 align-middle">Invoice #</th>
                  <th className="px-4 py-3.5 align-middle">Customer Name & Email</th>
                  <th className="px-4 py-3.5 align-middle">Template Downloaded</th>
                  <th className="px-4 py-3.5 align-middle">Paid Amount ({currencyConf.code})</th>
                  <th className="px-4 py-3.5 align-middle">Method</th>
                  <th className="px-4 py-3.5 align-middle">Status</th>
                  <th className="px-4 py-3.5 align-middle">Date</th>
                  <th className="px-4 py-3.5 align-middle text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTxns.map((txn) => (
                  <tr key={txn.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 align-middle font-mono font-bold text-slate-900">
                      {txn.invoiceNumber}
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <p className="font-bold text-slate-900">{txn.customerName}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{txn.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3.5 align-middle font-semibold text-slate-700">
                      {txn.plan}
                    </td>
                    <td className="px-4 py-3.5 align-middle font-bold text-slate-900 font-mono">
                      {formatRegionalPrice(txn.amount, currency)}
                    </td>
                    <td className="px-4 py-3.5 align-middle text-slate-600">
                      {txn.paymentMethod}
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${txn.status === "succeeded"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60"
                            : "bg-slate-100 text-slate-600 border border-slate-200"
                          }`}
                      >
                        {txn.status === "succeeded" ? "Completed" : "Refunded"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 align-middle text-slate-400 font-mono text-[11px]">
                      {txn.date}
                    </td>
                    <td className="px-4 py-3.5 align-middle text-right">
                      {txn.status === "succeeded" ? (
                        <button
                          onClick={() => handleRefund(txn.id, txn.invoiceNumber, txn.amount)}
                          className="px-2.5 py-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 text-[11px] font-semibold transition-colors inline-flex items-center gap-1 ml-auto"
                        >
                          <RotateCcw className="w-3 h-3" /> Refund
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-medium">Refunded</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════
          MODAL 1: CREATE / EDIT CATEGORY WITH MULTI-NAME SELECTION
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
                  placeholder="Brief description of this category..."
                  value={catModal.data.description || ""}
                  onChange={(e) => setCatModal(prev => ({ ...prev, data: { ...prev.data, description: e.target.value } }))}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-900 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Assign Template Names ({catModal.data.templateNameIds?.length || 0} selected)
                </label>
                <p className="text-xs text-slate-400 mb-2">Check each template name that belongs in this category:</p>

                <div className="max-h-48 overflow-y-auto space-y-1.5 p-3 bg-slate-50 rounded-xl border border-slate-200">
                  {apiNames.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No template names available.</p>
                  ) : (
                    apiNames.map((n) => {
                      const isChecked = catModal.data.templateNameIds?.includes(n.id);
                      return (
                        <div
                          key={n.id}
                          onClick={() => handleToggleNameInCategory(n.id)}
                          className={`flex items-center justify-between p-2 rounded-lg cursor-pointer transition-colors ${isChecked
                              ? "bg-purple-100/70 border border-brand-purple/30 text-brand-purple font-bold"
                              : "hover:bg-slate-100 text-slate-700"
                            }`}
                        >
                          <span className="text-xs">{n.name} (ID: {n.id})</span>
                          <div
                            className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${isChecked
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
          MODAL 2: ADD / EDIT TEMPLATE NAME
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

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  {nameModal.data.id && (
                    <button
                      type="button"
                      onClick={() => handleDeleteName(nameModal.data.id!, nameModal.data.name)}
                      className="px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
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
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          MODAL 3: PRICING & FULL PROMOTIONAL DISCOUNT MODAL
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
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Select Template <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={detailModal.data.template ?? ""}
                  onChange={(e) => setDetailModal(prev => ({ ...prev, data: { ...prev.data, template: Number(e.target.value) } }))}
                  className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-900"
                >
                  <option value="" disabled>Choose a template...</option>
                  {apiNames.length > 0 ? (
                    apiNames.map(n => (
                      <option key={n.id} value={n.id}>{n.name} (ID: {n.id})</option>
                    ))
                  ) : (
                    templates.slice(0, 3).map((t, idx) => (
                      <option key={idx + 1} value={idx + 1}>{t.name} (Template {idx + 1})</option>
                    ))
                  )}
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
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${detailModal.data.is_free ? "bg-emerald-500" : "bg-slate-200"
                    }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${detailModal.data.is_free ? "translate-x-6" : "translate-x-1"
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
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${detailModal.data.has_discount ? "bg-orange-500" : "bg-slate-200"
                        }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${detailModal.data.has_discount ? "translate-x-6" : "translate-x-1"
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

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <div>
                  {detailModal.data.id && (
                    <button
                      type="button"
                      onClick={() => handleDeleteDetail(detailModal.data.id!, detailModal.data.template)}
                      className="px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2">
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
                    {isSavingDetail ? "Saving..." : "Save Pricing & Discount"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          MODAL 4: FULL CATEGORIES MANAGER POPUP
      ════════════════════════════════════════════════════════════ */}
      {isCategoriesManagerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-brand-purple" />
                <h3 className="font-bold text-slate-900 text-base">Categories & Assigned Names</h3>
              </div>
              <button
                onClick={() => setIsCategoriesManagerOpen(false)}
                className="text-slate-400 hover:text-slate-700 text-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-4 flex-1">
              <div className="flex items-center justify-between pb-2">
                <p className="text-xs text-slate-500">
                  Manage domain categories and view which templates belong to each category.
                </p>
                <button
                  onClick={() => { setIsCategoriesManagerOpen(false); handleOpenCatModal(); }}
                  className="px-3 py-1.5 bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow-xs shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" /> New Category
                </button>
              </div>

              <div className="space-y-3">
                {categories.map((c) => {
                  const assignedNames = apiNames.filter(n => c.templateNameIds.includes(n.id));
                  return (
                    <div
                      key={c.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col gap-2 hover:border-slate-300 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Layers className="w-4 h-4 text-brand-purple" />
                          <h4 className="font-bold text-slate-900 text-sm">{c.name}</h4>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold font-mono">
                            {c.templateNameIds.length} names
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => { setIsCategoriesManagerOpen(false); handleOpenCatModal(c); }}
                            className="p-1.5 text-slate-400 hover:text-brand-purple hover:bg-white rounded-lg transition-colors"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteCategory(c.id, c.name)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {c.description && (
                        <p className="text-xs text-slate-500">{c.description}</p>
                      )}

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {assignedNames.length === 0 ? (
                          <span className="text-[11px] text-slate-400 italic">No template names assigned yet</span>
                        ) : (
                          assignedNames.map(n => (
                            <span
                              key={n.id}
                              className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-white text-slate-700 border border-slate-200 group"
                            >
                              <span>{n.name}</span>
                              <button
                                type="button"
                                onClick={() => handleDeleteName(n.id, n.name)}
                                className="text-slate-400 hover:text-rose-600 transition-colors"
                                title={`Delete "${n.name}"`}
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50 flex justify-end">
              <button
                onClick={() => setIsCategoriesManagerOpen(false)}
                className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 rounded-xl transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Custom Confirmation Modal ── */}
      {confirmModal.open && (
        <div 
          onClick={() => setConfirmModal(prev => ({ ...prev, open: false }))}
          className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in zoom-in-95 duration-150 p-6 space-y-4 border border-slate-100"
          >
            <div className="flex items-start gap-3">
              <div className={`p-2.5 rounded-xl shrink-0 ${confirmModal.isDestructive ? "bg-rose-50 text-rose-600" : "bg-purple-50 text-brand-purple"}`}>
                {confirmModal.isDestructive ? <Trash2 className="w-5 h-5" /> : <Layers className="w-5 h-5" />}
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-slate-900 text-base">{confirmModal.title}</h3>
                <p className="text-xs text-slate-500 leading-relaxed">{confirmModal.message}</p>
              </div>
            </div>

            <div className="pt-3 flex justify-end gap-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setConfirmModal(prev => ({ ...prev, open: false }))}
                className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl text-xs transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const onConf = confirmModal.onConfirm;
                  setConfirmModal(prev => ({ ...prev, open: false }));
                  await onConf();
                }}
                className={`px-4 py-2 font-bold text-white rounded-xl text-xs shadow-md transition-colors ${
                  confirmModal.isDestructive ? "bg-rose-600 hover:bg-rose-700" : "bg-brand-purple hover:bg-brand-purple-dark"
                }`}
              >
                {confirmModal.confirmText || "Confirm"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Live Preview Modals ── */}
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
              onSectionClick={() => { }}
              onChange={() => { }}
              onSectionsChange={() => { }}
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
