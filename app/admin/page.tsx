"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  DollarSign, TrendingUp, CreditCard, LayoutTemplate,
  Edit3, ExternalLink, Sparkles, Search,
  Eye, Tags, Percent, RefreshCw, Trash2,
  Plus, Check, ShieldCheck, Users, 
  Clock, ChevronLeft, ChevronRight, 
  AlertTriangle, ListFilter, PenLine, X
} from "lucide-react";
import { fetchClient } from "@/lib/apiClient";
import {
  ApiDashboardSummary,
  ApiRevenueSummary,
  ApiAdminUser,
  PaginatedAdminUsers,
  fetchAdminDashboardSummary,
  fetchAdminRevenueSummary,
  fetchAdminUsers,
  formatAdminCurrency,
} from "@/lib/adminApi";
import { useAdminToast } from "@/components/admin/AdminToastContext";
import { useAdminConfirm } from "@/components/admin/AdminConfirmContext";

// Live Interactive Preview Modals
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

// ─── Interfaces (Strictly matching Swagger APIs) ──────────────────────────────
export interface ApiTemplateName {
  id: number;
  name: string;
  slug?: string;
  is_active?: boolean;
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

export interface MockTransaction {
  id: string;
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  plan: string;
  amount: number;
  status: "succeeded" | "refunded";
  date: string;
}

export interface SystemSlot {
  slot: number;
  title: string;
  displayName: string;
  subtitle: string;
  builderSlug: string;
  image: string;
  atsScore: number;
  defaultPrice: string;
  defaultIsFree: boolean;
}

function getErrorMessage(
  error: unknown,
  fallback: string
): string {
  return error instanceof Error ? error.message : fallback;
}

export const SYSTEM_SLOTS: SystemSlot[] = [
  {
    slot: 1,
    title: "Template 1",
    displayName: "The Professional",
    subtitle: "Single-Column Executive Layout",
    builderSlug: "template-1",
    image: "/landing_page/templates/template-1.png",
    atsScore: 99,
    defaultPrice: "0.00",
    defaultIsFree: true,
  },
  {
    slot: 2,
    title: "Template 2",
    displayName: "Modern Tech",
    subtitle: "Two-Column Minimalist Layout",
    builderSlug: "template-2",
    image: "/landing_page/templates/template-2.png",
    atsScore: 96,
    defaultPrice: "19.99",
    defaultIsFree: false,
  },
  {
    slot: 3,
    title: "Template 3",
    displayName: "Executive ATS",
    subtitle: "Multi-Section Leadership Layout",
    builderSlug: "template-3",
    image: "/landing_page/templates/template-3.png",
    atsScore: 98,
    defaultPrice: "14.99",
    defaultIsFree: false,
  },
];

const INITIAL_TRANSACTIONS: MockTransaction[] = [
  { id: "txn_101", invoiceNumber: "INV-2026-0401", customerName: "Alex Morgan", customerEmail: "alex.morgan@techcorp.io", plan: "Modern Minimalist", amount: 19.99, status: "succeeded", date: "2026-04-01" },
  { id: "txn_102", invoiceNumber: "INV-2026-0402", customerName: "Sophia Ramirez", customerEmail: "sophia.r@designhub.co", plan: "Executive ATS", amount: 14.99, status: "succeeded", date: "2026-04-03" },
  { id: "txn_103", invoiceNumber: "INV-2026-0403", customerName: "Marcus Vance", customerEmail: "marcus.v@cloudscale.net", plan: "Modern Tech", amount: 9.99, status: "succeeded", date: "2026-04-05" },
  { id: "txn_104", invoiceNumber: "INV-2026-0404", customerName: "Elena Rostova", customerEmail: "elena.r@innovate.de", plan: "The Professional", amount: 0.00, status: "succeeded", date: "2026-04-07" },
  { id: "txn_105", invoiceNumber: "INV-2026-0405", customerName: "Liam O'Connor", customerEmail: "liam.oconnor@dublin.ie", plan: "Executive ATS", amount: 14.99, status: "refunded", date: "2026-04-08" },
];

export default function AdminUnifiedDashboardPage() {
  const { toast } = useAdminToast();
  const { confirm } = useAdminConfirm();

  // State
  const [transactions, setTransactions] = useState<MockTransaction[]>(INITIAL_TRANSACTIONS);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [apiNames, setApiNames] = useState<ApiTemplateName[]>([]);
  const [apiDetails, setApiDetails] = useState<ApiTemplateDetail[]>([]);
  const [dashboardSummary, setDashboardSummary] = useState<ApiDashboardSummary | null>(null);
  const [revenueSummary, setRevenueSummary] = useState<ApiRevenueSummary | null>(null);
  const [usersData, setUsersData] = useState<PaginatedAdminUsers>({
    count: 0,
    next: null,
    previous: null,
    results: [],
  });
  const [usersPage, setUsersPage] = useState(1);
  const [usersPageSize, setUsersPageSize] = useState(10);
  const [usersSearch, setUsersSearch] = useState("");
  const [isLoadingUsers, setIsLoadingUsers] = useState(true);
  const [usersError, setUsersError] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Modals
  const [previewTemplateId, setPreviewTemplateId] = useState<number | null>(null);

  // Template Detail / Pricing Modal
  const [detailModal, setDetailModal] = useState<{
    open: boolean;
    targetVisualKey: number;
    data: {
      id?: number;
      template: number;
      template_name: string;
      nameMode: "dropdown" | "manual";
      manualName: string;
      price: string;
      discount_price: string;
      is_free: boolean;
    };
  }>({
    open: false,
    targetVisualKey: 1,
    data: {
      id: undefined,
      template: 0,
      template_name: "",
      nameMode: "dropdown",
      manualName: "",
      price: "19.99",
      discount_price: "",
      is_free: false,
    }
  });
  const [isSavingDetail, setIsSavingDetail] = useState(false);

  // Unified Template Names Management Modal (Interactive CRUD + Dropdown Selection + Manual Input)
  const [namesManagerModal, setNamesManagerModal] = useState<{
    open: boolean;
    newManualName: string;
    selectedNameId: number | null;
    editingId: number | null;
    editingText: string;
    searchFilter: string;
  }>({
    open: false,
    newManualName: "",
    selectedNameId: null,
    editingId: null,
    editingText: "",
    searchFilter: "",
  });
  const [isAddingName, setIsAddingName] = useState(false);
  const [isUpdatingName, setIsUpdatingName] = useState(false);

  // ── Load Paginated Users ──
  const loadUsersPage = useCallback(async (page: number, pageSize: number) => {
    setIsLoadingUsers(true);
    setUsersError(null);
    try {
      const data = await fetchAdminUsers(page, pageSize);
      setUsersData({
        count: data?.count ?? 0,
        next: data?.next ?? null,
        previous: data?.previous ?? null,
        results: Array.isArray(data?.results) ? data.results : [],
      });
      setUsersPage(page);
      setUsersPageSize(pageSize);
    } catch (err: unknown) {
      const msg = getErrorMessage(
        err,
        "Failed to load registered users."
      );
      setUsersError(msg);
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  // ── Load Real API Data ──
  const loadApiData = useCallback(async (silent = false) => {
    if (!silent) setIsRefreshing(true);
    try {
      const [namesData, detailsData, summaryData, revData] = await Promise.all([
        fetchClient<ApiTemplateName[]>("product/template-names/", {}, false, false).catch(() => [] as ApiTemplateName[]),
        fetchClient<ApiTemplateDetail[]>("product/cv-template-details/", {}, false, false).catch(() => [] as ApiTemplateDetail[]),
        fetchAdminDashboardSummary().catch(() => null),
        fetchAdminRevenueSummary().catch(() => null),
      ]);
      setApiNames(Array.isArray(namesData) ? namesData : []);
      setApiDetails(Array.isArray(detailsData) ? detailsData : []);
      if (summaryData) setDashboardSummary(summaryData);
      if (revData) setRevenueSummary(revData);
      await loadUsersPage(usersPage, usersPageSize);
    } catch (err: unknown) {
      console.warn("API load error", err);
    } finally {
      setIsRefreshing(false);
      setIsLoading(false);
    }
  }, [loadUsersPage, usersPage, usersPageSize]);

  useEffect(() => {
    let cancelled = false;

    const loadInitialData = async () => {
      try {
        const [namesData, detailsData, summaryData, revData] =
          await Promise.all([
            fetchClient<ApiTemplateName[]>(
              "product/template-names/",
              {},
              false,
              false
            ).catch(() => [] as ApiTemplateName[]),

            fetchClient<ApiTemplateDetail[]>(
              "product/cv-template-details/",
              {},
              false,
              false
            ).catch(() => [] as ApiTemplateDetail[]),

            fetchAdminDashboardSummary().catch(() => null),

            fetchAdminRevenueSummary().catch(() => null),
          ]);

        if (cancelled) return;

        setApiNames(Array.isArray(namesData) ? namesData : []);
        setApiDetails(Array.isArray(detailsData) ? detailsData : []);

        if (summaryData) setDashboardSummary(summaryData);
        if (revData) setRevenueSummary(revData);

        try {
          const data = await fetchAdminUsers(1, 10);

          if (cancelled) return;

          setUsersData({
            count: data?.count ?? 0,
            next: data?.next ?? null,
            previous: data?.previous ?? null,
            results: Array.isArray(data?.results) ? data.results : [],
          });
        } catch (err: unknown) {
          if (cancelled) return;

          setUsersError(
            getErrorMessage(err, "Failed to load registered users.")
          );
        }
      } catch (err: unknown) {
        if (!cancelled) {
          console.warn("API load error", err);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
          setIsLoadingUsers(false);
        }
      }
    };

    void loadInitialData();

    return () => {
      cancelled = true;
    };
  }, []);

  // ── Sorted details by primary ID ascending ──
  const sortedDetails = useMemo(() => {
    return [...apiDetails].sort((a, b) => a.id - b.id);
  }, [apiDetails]);

  // ── Helper: Name Resolution ──
  const resolveTemplateName = (tpl?: ApiTemplateDetail): { name: string; isUnassigned: boolean } => {
    if (!tpl) return { name: "", isUnassigned: true };
    // 1. Check if ID matches an entry in apiNames
    if (tpl.template > 0) {
      const found = apiNames.find(n => n.id === tpl.template);
      if (found && found.name?.trim() && found.name.trim().toLowerCase() !== "unassigned") {
        return { name: found.name.trim(), isUnassigned: false };
      }
    }
    // 2. Check if tpl.template_name is populated and not "unassigned"
    if (tpl.template_name && tpl.template_name.trim() && tpl.template_name.trim().toLowerCase() !== "unassigned") {
      return { name: tpl.template_name.trim(), isUnassigned: false };
    }
    // 3. Mark as unassigned
    return { name: "", isUnassigned: true };
  };

  const calcDiscountPercent = (base: string, discount: string): number => {
    const b = parseFloat(base) || 0;
    const d = parseFloat(discount) || 0;
    if (b <= 0 || d >= b || d <= 0) return 0;
    return Math.round(((b - d) / b) * 100);
  };

  // ── Refund Handler ──
  const handleRefund = async (id: string, invoice: string) => {
    const ok = await confirm({
      title: "Process Refund",
      message: `Are you sure you want to issue a full refund for invoice ${invoice}? This action cannot be reversed.`,
      confirmText: "Issue Refund",
      isDestructive: true
    });
    if (!ok) return;

    setTransactions(prev => prev.map(t => t.id === id ? { ...t, status: "refunded" } : t));
    toast(`Refund processed for ${invoice}`, "info");
  };

  // ── Open Template Pricing Modal ──
  const handleOpenDetailModal = (tpl?: ApiTemplateDetail, visualKey = 1) => {
    const { name: currentName } = resolveTemplateName(tpl);

    const initialTemplateId = tpl?.template && tpl.template > 0
      ? tpl.template
      : (apiNames.find(n => n.name.toLowerCase() !== "unassigned")?.id ?? 0);
    const hasExistingMatch = apiNames.some(n => n.id === tpl?.template && n.name.toLowerCase() !== "unassigned");

    const slotInfo = SYSTEM_SLOTS.find(s => s.slot === visualKey) || SYSTEM_SLOTS[0];

    setDetailModal({
      open: true,
      targetVisualKey: visualKey,
      data: {
        id: tpl?.id,
        template: hasExistingMatch ? initialTemplateId : 0,
        template_name: currentName,
        nameMode: hasExistingMatch ? "dropdown" : "manual",
        manualName: currentName || slotInfo.displayName,
        price: tpl ? tpl.price : slotInfo.defaultPrice,
        discount_price: tpl?.has_discount && tpl.discount_price !== "0.00" ? tpl.discount_price : "",
        is_free: tpl ? Boolean(tpl.is_free) : slotInfo.defaultIsFree,
      }
    });
  };

  // ── Save Template Pricing Configuration ──
  const handleSaveDetail = async (e: React.FormEvent) => {
    e.preventDefault();
    const { id, template, price, discount_price, is_free, nameMode, manualName } = detailModal.data;

    setIsSavingDetail(true);
    try {
      let finalTemplateId = template;
      let finalTemplateName = "";

      // 1. Handle Manual Name Creation or Assignment
      if (nameMode === "manual" && manualName.trim()) {
        const trimmed = manualName.trim();
        finalTemplateName = trimmed;

        // If this template detail already has an assigned TemplateName that is NOT shared and NOT "unassigned",
        // update that specific template's dedicated name via PATCH!
        const currentNameObj = apiNames.find(n => n.id === template);
        const isCurrentDedicated = template > 0 && currentNameObj && currentNameObj.name.toLowerCase() !== "unassigned";
        const isSharedWithOtherDetails = isCurrentDedicated && apiDetails.filter(d => d.template === template && d.id !== id).length > 0;

        if (isCurrentDedicated && !isSharedWithOtherDetails) {
          // Dedicated to this template: PATCH it directly
          try {
            await fetchClient(`product/template-names/${template}/`, {
              method: "PATCH",
              body: JSON.stringify({ name: trimmed })
            }, false, false);
            finalTemplateId = template;
            setApiNames(prev => prev.map(n => n.id === template ? { ...n, name: trimmed } : n));
          } catch {
            // Fallback to creating a new one if PATCH failed
            const created = await fetchClient<ApiTemplateName>("product/template-names/", {
              method: "POST",
              body: JSON.stringify({ name: trimmed })
            }, false, false);
            if (created?.id) {
              finalTemplateId = created.id;
              setApiNames(prev => [...prev.filter(n => n.id !== created.id), created]);
            }
          }
        } else {
          // No restriction from frontend on duplicate names:
          // Try to create an independent TemplateName record via POST
          try {
            const createdName = await fetchClient<ApiTemplateName>(
              "product/template-names/",
              {
                method: "POST",
                body: JSON.stringify({ name: trimmed })
              },
              false,
              false
            );
            if (createdName?.id) {
              finalTemplateId = createdName.id;
              setApiNames(prev => [...prev.filter(n => n.id !== createdName.id), createdName]);
            }
          } catch (postErr: unknown) {
            const existing = apiNames.find(
              n => n.name.toLowerCase() === trimmed.toLowerCase()
            );

            if (existing) {
              finalTemplateId = existing.id;
            } else {
              throw postErr;
            }
          }
        }
      } else if (finalTemplateId) {
        const selected = apiNames.find(n => n.id === finalTemplateId);
        if (selected) finalTemplateName = selected.name;
      }

      if (!finalTemplateId) {
        toast("Please select or enter a template name", "error");
        setIsSavingDetail(false);
        return;
      }

      // 2. Prepare Payload
      const priceNum = parseFloat(price || "0");
      const discountNum = parseFloat(discount_price || "0");
      const hasDiscount = !is_free && discountNum > 0 && discountNum < priceNum;

      const payload = {
        template: Number(finalTemplateId),
        price: is_free ? "0.00" : (price || "0.00"),
        has_discount: hasDiscount,
        discount_price: hasDiscount ? (discount_price || "0.00") : "0.00",
        is_free: Boolean(is_free)
      };

      const isEdit = typeof id === "number" && id > 0;
      const res = await fetchClient<ApiTemplateDetail>(
        isEdit ? `product/cv-template-details/${id}/` : "product/cv-template-details/",
        {
          method: isEdit ? "PATCH" : "POST",
          body: JSON.stringify(payload)
        },
        false,
        false
      );

      toast("Template pricing updated successfully!", "success");

      // 3. Update State for THIS specific template record only
      const updatedRecord: ApiTemplateDetail = {
        id: id || res?.id || Date.now(),
        template: Number(finalTemplateId),
        template_name: finalTemplateName || res?.template_name || "",
        price: payload.price,
        has_discount: payload.has_discount,
        discount_price: payload.discount_price,
        is_free: payload.is_free,
        final_price: payload.is_free
          ? "0.00"
          : (payload.has_discount && discountNum > 0 ? payload.discount_price : payload.price),
        updated_at: new Date().toISOString()
      };

      setApiDetails(prev => {
        if (isEdit) {
          // Updates ONLY this specific record by its primary ID!
          return prev.map(d => d.id === id ? { ...d, ...updatedRecord } : d);
        } else {
          return [...prev, updatedRecord];
        }
      });

      setDetailModal(prev => ({ ...prev, open: false }));
      await loadApiData(true);
    } catch (err: unknown) {
      toast(
        getErrorMessage(err, "Failed to save template configuration"),
        "error"
      );
    } finally {
      setIsSavingDetail(false);
    }
  };

  // ── Delete Template Pricing Detail ──
  const handleDeleteDetail = async (detailId: number) => {
    const target = apiDetails.find(d => d.id === detailId);
    const { name } = target ? resolveTemplateName(target) : { name: "this template" };

    const ok = await confirm({
      title: "Delete Template Pricing",
      message: `Are you sure you want to unpublish pricing for "${name || "this template"}"? The template design will remain in the system and you can reconfigure it anytime.`,
      confirmText: "Unpublish Template",
      isDestructive: true
    });
    if (!ok) return;

    try {
      await fetchClient(`product/cv-template-details/${detailId}/`, { method: "DELETE" }, false, false);
      toast("Template pricing deleted successfully", "success");
      setApiDetails(prev => prev.filter(d => d.id !== detailId));
      await loadApiData(true);
    } catch (err: unknown) {
      toast(
        (err instanceof Error ? err.message : "Failed to delete pricing detail"),
        "error"
      );
    }
  };

  // ── Open Template Names Registry Modal ──
  const handleOpenNamesModal = (focusNameId?: number) => {
    setNamesManagerModal(prev => ({
      ...prev,
      open: true,
      selectedNameId: focusNameId || null,
      editingId: null,
      editingText: "",
    }));
  };

  // ── Add New Template Name via Registry Modal ──
  const handleAddNameInModal = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = namesManagerModal.newManualName.trim();
    if (!trimmed) {
      toast("Please enter a template name", "error");
      return;
    }

    setIsAddingName(true);
    try {
      const res = await fetchClient<ApiTemplateName>(
        "product/template-names/",
        {
          method: "POST",
          body: JSON.stringify({ name: trimmed })
        },
        false,
        false
      );
      toast(`Template name "${trimmed}" registered successfully!`, "success");
      if (res?.id) {
        setApiNames(prev => [...prev.filter(n => n.id !== res.id), res]);
      }
      setNamesManagerModal(prev => ({ ...prev, newManualName: "", selectedNameId: res?.id || null }));
      await loadApiData(true);
    } catch (err: unknown) {
      toast(
        (err instanceof Error ? err.message : "Failed to register template name"),
        "error"
      );
    } finally {
      setIsAddingName(false);
    }
  };

  // ── Inline Edit / Update Existing Template Name ──
  const handleSaveInlineEditName = async (nameId: number) => {
    const trimmed = namesManagerModal.editingText.trim();
    if (!trimmed) {
      toast("Template name cannot be empty", "error");
      return;
    }

    setIsUpdatingName(true);
    try {
      const res = await fetchClient<ApiTemplateName>(
        `product/template-names/${nameId}/`,
        {
          method: "PATCH",
          body: JSON.stringify({ name: trimmed })
        },
        false,
        false
      );
      const savedName = res?.name || trimmed;
      toast(`Updated template name to "${savedName}"`, "success");

      setApiNames(prev => prev.map(n => n.id === nameId ? { ...n, name: savedName } : n));
      setApiDetails(prev => prev.map(d => d.template === nameId ? { ...d, template_name: savedName } : d));

      setNamesManagerModal(prev => ({ ...prev, editingId: null, editingText: "" }));
      await loadApiData(true);
    } catch (err: unknown) {
      toast(
        (err instanceof Error ? err.message : "Failed to update template name"),
        "error"
      );
    } finally {
      setIsUpdatingName(false);
    }
  };

  // ── Safe Delete Template Name (Preserves Templates with Frontend Shield) ──
  const handleDeleteName = async (nameId: number, nameTitle?: string) => {
    const affected = apiDetails.filter(d => d.template === nameId);
    const ok = await confirm({
      title: "Delete Template Name",
      message: affected.length > 0
        ? `Delete "${nameTitle || "this template name"}"? It is assigned to ${affected.length} active template(s). The templates will NOT be deleted; their names will simply be cleared so you can assign new names anytime.`
        : `Delete "${nameTitle || "this template name"}"? This action cannot be undone.`,
      confirmText: "Delete Name",
      isDestructive: true
    });
    if (!ok) return;

    try {
      // ── FRONTEND SHIELD AGAINST BACKEND on_delete=CASCADE ──
      // In the Django backend, CvTemplateDetail.template has on_delete=models.CASCADE.
      // If we delete the TemplateName directly, Django's database CASCADE would delete
      // the CvTemplateDetail record! To prevent this, we repoint the template detail
      // to an unassigned placeholder BEFORE issuing the delete request.
      if (affected.length > 0) {
        let placeholder = apiNames.find(n => n.name.toLowerCase() === "unassigned" && n.id !== nameId);
        if (!placeholder) {
          try {
            placeholder = await fetchClient<ApiTemplateName>(
              "product/template-names/",
              { method: "POST", body: JSON.stringify({ name: "Unassigned" }) },
              false,
              false
            );
            if (placeholder?.id) {
              setApiNames(prev => [...prev.filter(n => n.id !== placeholder!.id), placeholder!]);
            }
          } catch (placeholderErr) {
            console.warn("Could not create unassigned placeholder", placeholderErr);
          }
        }

        if (placeholder?.id) {
          for (const aff of affected) {
            try {
              await fetchClient(`product/cv-template-details/${aff.id}/`, {
                method: "PATCH",
                body: JSON.stringify({
                  template: placeholder.id,
                  price: aff.price || "0.00",
                  has_discount: Boolean(aff.has_discount),
                  discount_price: aff.discount_price || "0.00",
                  is_free: Boolean(aff.is_free)
                })
              }, false, false);
            } catch (patchErr) {
              console.warn(`Failed to repoint detail ${aff.id}`, patchErr);
            }
          }
        }
      }

      // Safe to delete now!
      await fetchClient(`product/template-names/${nameId}/`, { method: "DELETE" }, false, false);
      toast("Template name deleted successfully. Linked templates preserved.", "success");

      // Update local state
      setApiNames(prev => prev.filter(n => n.id !== nameId));
      setApiDetails(prev => prev.map(d => {
        if (d.template === nameId) {
          return { ...d, template: 0, template_name: "" };
        }
        return d;
      }));

      setNamesManagerModal(prev => ({
        ...prev,
        editingId: prev.editingId === nameId ? null : prev.editingId,
        selectedNameId: prev.selectedNameId === nameId ? null : prev.selectedNameId,
      }));
      await loadApiData(true);
    } catch (err: unknown) {
      toast(
        (err instanceof Error ? err.message : "Failed to delete template name"),
        "error"
      );
    }
  };

  // ── Calculated KPIs (Live API with graceful fallback) ──
  const totalRevenueFallback = transactions.filter((t) => t.status === "succeeded").reduce((sum, t) => sum + t.amount, 0);
  const completedDownloadsCount = transactions.filter((t) => t.status === "succeeded").length;
  const activeCurrency = dashboardSummary?.currency || revenueSummary?.currency || "BDT";
  const totalUsersPages = Math.max(1, Math.ceil((usersData.count || 0) / usersPageSize));

  const filteredUsers = useMemo(() => {
    const q = usersSearch.trim().toLowerCase();
    if (!q) return usersData.results;
    return usersData.results.filter(
      (u) =>
        (u.full_name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        String(u.id).includes(q)
    );
  }, [usersData.results, usersSearch]);

  // ── Filtered Names for Management Modal (Excluding internal unassigned placeholder) ──
  const filteredRegistryNames = useMemo(() => {
    return apiNames.filter(n => {
      if (n.name.trim().toLowerCase() === "unassigned") return false;
      if (!namesManagerModal.searchFilter) return true;
      return n.name.toLowerCase().includes(namesManagerModal.searchFilter.toLowerCase());
    });
  }, [apiNames, namesManagerModal.searchFilter]);

  // ── Filtered Transactions ──
  const filteredTxns = transactions.filter((t) => {
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesSearch =
      t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300 pb-16">

      {/* ── Page Header ── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200">
        <div className="min-w-0">

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-heading">
            Admin Panel
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage store templates, live pricing rules, dynamic template names, and export transactions.
          </p>
        </div>

        {/* Top-Right Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
          <button
            onClick={() => loadApiData()}
            disabled={isRefreshing}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors disabled:opacity-50 shadow-xs shrink-0"
            title="Refresh from server"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-brand-purple" : ""}`} />
          </button>

          <button
            onClick={() => handleOpenNamesModal()}
            className="px-3.5 py-2.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 hover:border-brand-purple text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-xs whitespace-nowrap"
          >
            <Tags className="w-4 h-4 text-brand-purple shrink-0" />
            Manage Template Names
          </button>

          {/* <button
            onClick={() => handleOpenDetailModal()}
            className="px-4 py-2.5 bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-sm whitespace-nowrap"
          >
            <DollarSign className="w-4 h-4 shrink-0" />
            Assign New Pricing
          </button> */}
        </div>
      </div>

      {/* ── KPI Summary Cards (Live Admin Dashboard Summary API) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-full">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Total Revenue ({activeCurrency})
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-brand-purple flex items-center justify-center shrink-0">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tracking-tight block truncate">
              {dashboardSummary
                ? formatAdminCurrency(dashboardSummary.total_revenue, dashboardSummary.currency)
                : formatAdminCurrency(totalRevenueFallback, activeCurrency)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center shrink-0">
              <TrendingUp className="w-3 h-3 mr-0.5" /> Successful Payments
            </span>
          </div>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-full">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Payments Status</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-brand-purple flex items-center justify-center shrink-0">
              <CreditCard className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tracking-tight block">
              {dashboardSummary ? dashboardSummary.successful_payments : completedDownloadsCount}
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full shrink-0">
              Completed
            </span>
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1 shrink-0">
              <Clock className="w-3 h-3" />
              {dashboardSummary ? dashboardSummary.pending_payments : 0} Pending
            </span>
          </div>
        </div>

        <div
          onClick={() => {
            const el = document.getElementById("registered-users-section");
            el?.scrollIntoView({ behavior: "smooth" });
          }}
          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-full cursor-pointer hover:border-brand-purple transition-all group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Registered Users</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-brand-purple flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tracking-tight block">
              {dashboardSummary ? dashboardSummary.total_users : usersData.count}
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-brand-purple group-hover:underline">
              View Users ↓
            </span>
          </div>
        </div>

        <div
          onClick={() => handleOpenNamesModal()}
          className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-full cursor-pointer hover:border-brand-purple transition-all group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Templates & Names</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-brand-purple flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <Tags className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tracking-tight">
              {apiDetails.length}
            </span>
            <span className="text-xs font-semibold text-slate-400">
              / {apiNames.length} names
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-brand-purple group-hover:underline font-bold">
              Manage Names →
            </span>
          </div>
        </div>
      </div>

      {/* ── Revenue Breakdown Strip (Live Revenue Summary API) ── */}
      {/* <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-brand-purple" />
            <h2 className="text-sm font-bold text-slate-900 font-heading">Revenue Breakdown</h2>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Successful Payments
            </span>
          </div>
          <span className="text-[11px] font-mono font-semibold text-slate-500">
            Currency: {revenueSummary?.currency || activeCurrency}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
          <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold mb-1">
              <span>Today&apos;s Revenue</span>
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
            </div>
            <p className="text-xl font-extrabold text-slate-900 font-heading">
              {revenueSummary
                ? formatAdminCurrency(revenueSummary.daily_revenue, revenueSummary.currency)
                : "—"}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-100">
            <div className="flex items-center justify-between text-xs text-slate-500 font-semibold mb-1">
              <span>Current Month Revenue</span>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            </div>
            <p className="text-xl font-extrabold text-slate-900 font-heading">
              {revenueSummary
                ? formatAdminCurrency(revenueSummary.monthly_revenue, revenueSummary.currency)
                : "—"}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-purple-50/50 border border-purple-100">
            <div className="flex items-center justify-between text-xs text-brand-purple font-semibold mb-1">
              <span>All-Time Total Revenue</span>
              <DollarSign className="w-3.5 h-3.5 text-brand-purple" />
            </div>
            <p className="text-xl font-extrabold text-slate-900 font-heading">
              {revenueSummary
                ? formatAdminCurrency(revenueSummary.total_revenue, revenueSummary.currency)
                : dashboardSummary
                  ? formatAdminCurrency(dashboardSummary.total_revenue, dashboardSummary.currency)
                  : "—"}
            </p>
          </div>
        </div>
      </div> */}

      {/* ── SECTION 1: STORE TEMPLATES & PRICING (Unified Single Page) ── */}
      <div id="store-templates-section" className="space-y-6 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200 shadow-xs">
          <div>
            <h2 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <LayoutTemplate className="w-5 h-5 text-brand-purple" />
              Store Templates & Live Pricing
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Live pricing, dynamic names, and discount configurations published on store & builder.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search templates..."
                className="h-8.5 pl-8.5 pr-3 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-purple w-40 sm:w-56"
              />
            </div>

            {/* Setup / Assign Pricing Button */}
            <button
              onClick={() => handleOpenDetailModal()}
              className="px-3.5 py-2 bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 shadow-xs shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Assign Pricing</span>
            </button>
          </div>
        </div>

        {/* Dynamic Cards Grid: 3 Core Visual Templates */}
        {isLoading ? (
          <div className="text-center py-10 text-slate-500">
            Loading templates...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SYSTEM_SLOTS.map((slot) => {
              const detail = sortedDetails[slot.slot - 1];
              const isConfigured = Boolean(detail);
              const { name, isUnassigned } = resolveTemplateName(detail);
              const basePrice = detail?.price || slot.defaultPrice;
              const finalPrice = detail?.final_price || detail?.price || slot.defaultPrice;
              const hasDiscount = detail?.has_discount || false;
              const isFree = detail ? detail.is_free : slot.defaultIsFree;
              const discountPct = hasDiscount ? calcDiscountPercent(basePrice, detail?.discount_price || finalPrice) : 0;

              if (searchQuery) {
                const matchName = name && name.toLowerCase().includes(searchQuery.toLowerCase());
                const matchSlot = slot.displayName.toLowerCase().includes(searchQuery.toLowerCase());
                if (!matchName && !matchSlot) return null;
              }

              return (
                <div
                  key={slot.slot}
                  className={`bg-white rounded-2xl border ${!isConfigured
                    ? "border-slate-200 border-dashed"
                    : isUnassigned
                      ? "border-amber-300 ring-2 ring-amber-100"
                      : "border-slate-200"
                    } flex flex-col overflow-hidden shadow-xs hover:shadow-md transition-all group`}
                >
                  {/* Visual Thumbnail */}
                  <div className="relative aspect-[16/11] bg-slate-100 overflow-hidden border-b border-slate-100">
                    <Image
                      src={slot.image}
                      alt={name || slot.title}
                      fill
                      className={`object-cover object-top transition-transform duration-500 group-hover:scale-105 ${!isConfigured ? "opacity-80" : ""
                        }`}
                      unoptimized
                    />

                    {/* Top-Left Badges */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                      {!isConfigured ? (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs bg-slate-700 text-white flex items-center gap-1">
                          Unpublished
                        </span>
                      ) : isUnassigned ? (
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs bg-amber-500 text-white flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" /> No Name Assigned
                        </span>
                      ) : (
                        <span
                          className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full shadow-xs ${isFree ? "bg-emerald-600 text-white" : "bg-brand-purple text-white"
                            }`}
                        >
                          {isFree ? "Free Tier" : "Pro Paid"}
                        </span>
                      )}

                      {hasDiscount && !isFree && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shadow-xs bg-rose-600 text-white flex items-center gap-1">
                          <Percent className="w-2.5 h-2.5" />
                          {discountPct > 0 ? `${discountPct}% OFF` : "Sale"}
                        </span>
                      )}
                    </div>

                    {/* Top-Right ATS Score */}
                    <div className="absolute top-3 right-3 z-10">
                      <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-white/95 text-slate-900 shadow-xs border border-slate-200">
                        {slot.atsScore}% ATS
                      </span>
                    </div>

                    {/* Hover Overlay Buttons */}
                    <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-4 backdrop-blur-xs">
                      <button
                        onClick={() => setPreviewTemplateId(slot.slot)}
                        className="w-full py-2 bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" /> Live Preview
                      </button>
                      <Link
                        href={`/builder/${slot.builderSlug}`}
                        target="_blank"
                        className="w-full text-center py-2 bg-white hover:bg-slate-100 text-slate-900 text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-slate-500" /> Launch in Builder
                      </Link>
                    </div>
                  </div>

                  {/* Card Details Body */}
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="text-xs font-bold text-slate-700">
                          {slot.title}
                        </span>
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" /> ATS Ready
                        </span>
                      </div>

                      {/* Template Name Display */}
                      {!isConfigured ? (
                        <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-0.5">
                          <h3 className="font-extrabold text-slate-700 text-sm">{slot.displayName}</h3>
                          <p className="text-[11px] text-slate-400">Not published to store yet</p>
                        </div>
                      ) : isUnassigned ? (
                        <div className="p-2.5 bg-amber-50/90 rounded-xl border border-amber-200 text-amber-800 text-xs font-bold flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                          <span>No Template Name Assigned</span>
                        </div>
                      ) : (
                        <h3 className="font-extrabold text-slate-900 text-base leading-snug break-words">
                          {name || slot.displayName}
                        </h3>
                      )}

                      {/* Pricing Box */}
                      <div className="mt-3.5 p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs">
                        <span className="text-slate-500 font-semibold">Store Price:</span>
                        <div className="text-right">
                          {!isConfigured ? (
                            <span className="font-bold text-slate-400 text-xs italic">Unpublished</span>
                          ) : isFree ? (
                            <span className="font-black text-emerald-600 text-sm">FREE</span>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              {hasDiscount && (
                                <span className="text-slate-400 line-through font-semibold text-xs">
                                  {activeCurrency} {parseFloat(basePrice).toFixed(2)}
                                </span>
                              )}
                              <span className="font-black text-slate-900 text-sm">
                                {activeCurrency} {parseFloat(finalPrice).toFixed(2)}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Card Action Button */}
                    <div className="pt-2 flex items-center gap-2">
                      {!isConfigured ? (
                        <button
                          onClick={() => handleOpenDetailModal(undefined, slot.slot)}
                          className="w-full py-2.5 px-3 bg-brand-purple hover:bg-brand-purple-dark text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Setup & Publish {slot.title}
                        </button>
                      ) : (
                        <>
                          <button
                            onClick={() => handleOpenDetailModal(detail, slot.slot)}
                            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-1.5 shadow-xs ${isUnassigned
                              ? "bg-amber-500 hover:bg-amber-600 text-white"
                              : "bg-purple-50 hover:bg-purple-100/70 border border-purple-200 text-brand-purple"
                              }`}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            {isUnassigned ? "Assign Name & Pricing" : "Edit Pricing & Template"}
                          </button>
                          <button
                            onClick={() => handleDeleteDetail(detail.id)}
                            className="p-2 rounded-xl border border-red-200 hover:bg-red-50 text-red-500 transition-colors"
                            title="Unpublish Pricing Configuration"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Extra Custom Templates if any exist */}
        {sortedDetails.length > 3 && (
          <div className="space-y-4 pt-6 border-t border-slate-200">
            <h4 className="font-bold text-slate-800 text-sm">
              Additional Store Templates ({sortedDetails.length - 3})
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {sortedDetails.slice(3).map((extra, extraIdx) => {
                const visualSlot = SYSTEM_SLOTS[extraIdx % 3];
                const { name } = resolveTemplateName(extra);
                const finalPrice = parseFloat(extra.final_price || extra.price) || 0;
                return (
                  <div key={extra.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-400">Custom Template #{extraIdx + 4}</span>
                      <button onClick={() => handleDeleteDetail(extra.id)} className="text-red-500 hover:text-red-700">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <h5 className="font-bold text-slate-900 text-base">{name || "(No Name Assigned)"}</h5>
                    <div className="flex items-center justify-between text-xs p-2.5 bg-slate-50 rounded-xl">
                      <span>Price:</span>
                      <span className="font-bold">{activeCurrency} {finalPrice.toFixed(2)}</span>
                    </div>
                    <button
                      onClick={() => handleOpenDetailModal(extra, visualSlot.slot)}
                      className="w-full py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold transition-colors"
                    >
                      Edit Pricing & Name
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── SECTION 2: REGISTERED USERS (Live Admin Users API) ── */}
      <div id="registered-users-section" className="space-y-4 pt-6 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <Users className="w-5 h-5 text-brand-purple" />
              Registered Users
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-brand-purple border border-purple-200">
                {usersData.count}
              </span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Paginated directory of all registered user accounts.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={usersSearch}
                onChange={(e) => setUsersSearch(e.target.value)}
                placeholder="Filter current page..."
                className="h-9 pl-8.5 pr-3 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-brand-purple w-44 sm:w-56"
              />
            </div>

            <select
              value={usersPageSize}
              onChange={(e) => loadUsersPage(1, Number(e.target.value))}
              className="h-9 px-3 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-purple"
              aria-label="Users per page"
            >
              {[5, 10, 20, 50].map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>

            <button
              onClick={() => loadUsersPage(usersPage, usersPageSize)}
              disabled={isLoadingUsers}
              className="h-9 px-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoadingUsers ? "animate-spin text-brand-purple" : ""}`} />
              <span>Reload</span>
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          {usersError ? (
            <div className="p-8 text-center space-y-3">
              <p className="text-xs text-rose-600 font-medium">{usersError}</p>
              <button
                onClick={() => loadUsersPage(usersPage, usersPageSize)}
                className="px-4 py-2 bg-brand-purple text-white rounded-xl text-xs font-bold"
              >
                Retry Loading Users
              </button>
            </div>
          ) : isLoadingUsers ? (
            <div className="p-10 text-center text-xs text-slate-500">
              Loading registered users...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-10 text-center text-xs text-slate-500">
              No users found on this page.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3.5 align-middle">User ID</th>
                    <th className="px-4 py-3.5 align-middle">Full Name</th>
                    <th className="px-4 py-3.5 align-middle">Email Address</th>
                    <th className="px-4 py-3.5 align-middle">Role</th>
                    <th className="px-4 py-3.5 align-middle">Account Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((u: ApiAdminUser) => {
                    const displayName = u.full_name?.trim() || "Unnamed User";
                    const initial = displayName.charAt(0).toUpperCase();
                    return (
                      <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="px-4 py-3.5 align-middle font-mono font-semibold text-slate-500">
                          #{u.id}
                        </td>
                        <td className="px-4 py-3.5 align-middle">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-purple-50 text-brand-purple border border-purple-200 flex items-center justify-center font-bold text-xs shrink-0">
                              {initial}
                            </div>
                            <span className="font-bold text-slate-900">{displayName}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3.5 align-middle font-mono text-slate-600">
                          {u.email}
                        </td>
                        <td className="px-4 py-3.5 align-middle">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${u.is_staff
                              ? "bg-purple-50 text-brand-purple border border-purple-200"
                              : "bg-slate-100 text-slate-600 border border-slate-200"
                              }`}
                          >
                            {u.is_staff ? "Staff / Admin" : "User"}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 align-middle">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${u.is_active
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
                              : "bg-rose-50 text-rose-700 border border-rose-200/70"
                              }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${u.is_active ? "bg-emerald-500" : "bg-rose-500"
                                }`}
                            />
                            {u.is_active ? "Active" : "Inactive"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          <div className="px-4 py-3 bg-slate-50/70 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
            <span>
              Page <strong className="text-slate-800">{usersPage}</strong> of{" "}
              <strong className="text-slate-800">{totalUsersPages}</strong> •{" "}
              {usersData.count} total user{usersData.count === 1 ? "" : "s"}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => loadUsersPage(Math.max(1, usersPage - 1), usersPageSize)}
                disabled={!usersData.previous || isLoadingUsers}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-semibold inline-flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> Previous
              </button>
              <button
                onClick={() => loadUsersPage(usersPage + 1, usersPageSize)}
                disabled={!usersData.next || isLoadingUsers}
                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-semibold inline-flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none transition-colors"
              >
                Next <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── SECTION 3: RECENT RESUME DOWNLOADS & SALES ── */}
      {/* <div className="space-y-4 pt-6 border-t border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-brand-purple" />
              Recent Resume Downloads & Sales
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">Users who paid and downloaded their resumes ({activeCurrency})</p>
          </div>

          <div className="flex items-center gap-2.5">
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
                  <th className="px-4 py-3.5 align-middle">Paid Amount</th>
                  <th className="px-4 py-3.5 align-middle">Status</th>
                  <th className="px-4 py-3.5 align-middle">Date</th>
                  <th className="px-4 py-3.5 align-middle text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTxns.map((txn) => (
                  <tr key={txn.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="px-4 py-3.5 align-middle font-mono font-bold text-slate-900">{txn.invoiceNumber}</td>
                    <td className="px-4 py-3.5 align-middle">
                      <p className="font-bold text-slate-900">{txn.customerName}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{txn.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3.5 align-middle font-semibold text-slate-700">{txn.plan}</td>
                    <td className="px-4 py-3.5 align-middle font-bold text-slate-900 font-mono">{txn.currency || activeCurrency} {txn.amount.toFixed(2)}</td>
                    <td className="px-4 py-3.5 align-middle">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${txn.status === "succeeded" ? "bg-emerald-50 text-emerald-700 border border-emerald-200/60" : "bg-slate-100 text-slate-600 border border-slate-200"}`}>
                        {txn.status === "succeeded" ? "Completed" : "Refunded"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 align-middle text-slate-400 font-mono text-[11px]">{txn.date}</td>
                    <td className="px-4 py-3.5 align-middle text-right">
                      {txn.status === "succeeded" ? (
                        <button onClick={() => handleRefund(txn.id, txn.invoiceNumber)} className="px-2.5 py-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 text-[11px] font-semibold transition-colors inline-flex items-center gap-1 ml-auto">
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
      </div> */}

      {/* ════════════════════════════════════════════════════════════
          MODAL 1: TEMPLATE PRICING & NAME ASSIGNMENT
      ════════════════════════════════════════════════════════════ */}
      {detailModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 border border-slate-100">
            {(() => {
              const activeSlot = SYSTEM_SLOTS.find(s => s.slot === detailModal.targetVisualKey) || SYSTEM_SLOTS[0];
              return (
                <>
                  <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-purple-50 text-brand-purple flex items-center justify-center">
                        <DollarSign className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-sm">
                          {detailModal.data.id ? `Edit ${activeSlot.title}` : `Configure & Publish ${activeSlot.title}`}
                        </h3>
                        <p className="text-[11px] text-slate-500">{activeSlot.atsScore}% ATS Ready</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setDetailModal(prev => ({ ...prev, open: false }))}
                      className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveDetail} className="p-6 space-y-5 text-sm max-h-[85vh] overflow-y-auto">

                    {/* Visual Design Info Banner */}
                    <div className="flex items-center gap-3.5 p-3 bg-purple-50/70 rounded-2xl border border-purple-100">
                      <div className="relative w-16 h-12 rounded-xl overflow-hidden border border-purple-200 shrink-0 bg-slate-100">
                        <Image
                          src={activeSlot.image}
                          alt={activeSlot.title}
                          fill
                          className="object-cover object-top"
                          unoptimized
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="text-xs font-bold text-slate-900">{activeSlot.title}: {activeSlot.displayName}</p>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            {activeSlot.atsScore}% ATS
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">Interactive ATS Resume Canvas</p>
                      </div>
                    </div>

                    {/* Template Name Section */}
                    <div className="space-y-3 p-4 bg-slate-50/80 rounded-2xl border border-slate-200/80">
                      <div className="flex items-center justify-between">
                        <label className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                          <Tags className="w-3.5 h-3.5 text-brand-purple" />
                          Template Display Name <span className="text-red-500">*</span>
                        </label>
                      </div>

                      {/* Clean Segmented Control: Dropdown vs Manual (No Emojis) */}
                      <div className="grid grid-cols-2 p-1 bg-white rounded-xl border border-slate-200 gap-1 text-xs">
                        <button
                          type="button"
                          onClick={() => setDetailModal(prev => ({ ...prev, data: { ...prev.data, nameMode: "dropdown" } }))}
                          className={`py-1.5 font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${detailModal.data.nameMode === "dropdown"
                            ? "bg-brand-purple text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                          <ListFilter className="w-3.5 h-3.5" />
                          <span>Select from List</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDetailModal(prev => ({ ...prev, data: { ...prev.data, nameMode: "manual" } }))}
                          className={`py-1.5 font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${detailModal.data.nameMode === "manual"
                            ? "bg-brand-purple text-white shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                          <PenLine className="w-3.5 h-3.5" />
                          <span>Enter Manually</span>
                        </button>
                      </div>

                      {/* Mode 1: Select from Registered Names Dropdown */}
                      {detailModal.data.nameMode === "dropdown" && (
                        <div className="space-y-1.5">
                          <select
                            required={detailModal.data.nameMode === "dropdown"}
                            value={detailModal.data.template || ""}
                            onChange={(e) => {
                              const selId = Number(e.target.value);
                              const selName = apiNames.find(n => n.id === selId)?.name;
                              setDetailModal(prev => ({
                                ...prev,
                                data: {
                                  ...prev.data,
                                  template: selId,
                                  manualName: selName || "",
                                  template_name: selName || prev.data.template_name
                                }
                              }));
                            }}
                            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-900 font-semibold cursor-pointer text-xs"
                          >
                            <option value="" disabled>Choose a template name...</option>
                            {apiNames
                              .filter(n => n.name.trim().toLowerCase() !== "unassigned")
                              .map(n => {
                                const linkedDetail = apiDetails.find(d => d.template === n.id);
                                const isCurrent = detailModal.data.id && linkedDetail?.id === detailModal.data.id;
                                let labelSuffix = "";
                                if (isCurrent) {
                                  labelSuffix = " — (Current Name)";
                                } else if (linkedDetail) {
                                  labelSuffix = ` — (Assigned to ${linkedDetail.template_name || `Template #${linkedDetail.id}`})`;
                                } else {
                                  labelSuffix = " — (Not assigned)";
                                }

                                return (
                                  <option key={n.id} value={n.id}>
                                    {n.name}{labelSuffix}
                                  </option>
                                );
                              })}
                          </select>
                          <p className="text-[11px] text-slate-500">
                            Names marked &quot;(Not assigned)&quot; are available to use.
                          </p>
                          {apiNames.filter(n => n.name.trim().toLowerCase() !== "unassigned").length === 0 && (
                            <p className="text-xs text-amber-600">
                              No registered template names found. Switch to &quot;Enter Manually&quot; to type a name.
                            </p>
                          )}
                        </div>
                      )}

                      {/* Mode 2: Enter Name Manually */}
                      {detailModal.data.nameMode === "manual" && (
                        <div className="space-y-1.5">
                          <input
                            type="text"
                            required={detailModal.data.nameMode === "manual"}
                            placeholder={`e.g. ${activeSlot.displayName}`}
                            value={detailModal.data.manualName || ""}
                            onChange={(e) => setDetailModal(prev => ({ ...prev, data: { ...prev.data, manualName: e.target.value } }))}
                            className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-900 font-medium text-xs"
                          />
                          <p className="text-[11px] text-slate-400">
                            This name will be saved in the backend registry and assigned to {activeSlot.title}.
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Pricing Section (Clean, without 'Enable Promotional Discount') */}
                    <div className="space-y-4 pt-1">
                      {/* Free Tier Option */}
                      <div className="flex items-center justify-between p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
                        <div>
                          <p className="font-bold text-slate-800 text-xs sm:text-sm">Free Template</p>
                          <p className="text-[11px] text-slate-500">Allow users to export this resume template without charge</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setDetailModal(prev => ({
                            ...prev,
                            data: { ...prev.data, is_free: !prev.data.is_free }
                          }))}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${detailModal.data.is_free ? "bg-emerald-500" : "bg-slate-200"
                            }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${detailModal.data.is_free ? "translate-x-6" : "translate-x-1"
                              }`}
                          />
                        </button>
                      </div>

                      {/* Paid Pricing Fields */}
                      {!detailModal.data.is_free && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Regular Price (BDT) <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-[11px]">BDT</span>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                required={!detailModal.data.is_free}
                                placeholder="100.00"
                                value={detailModal.data.price || ""}
                                onChange={(e) => setDetailModal(prev => ({
                                  ...prev,
                                  data: { ...prev.data, price: e.target.value }
                                }))}
                                className="w-full pl-11 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-medium focus:outline-none focus:ring-2 focus:ring-brand-purple"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-slate-700 mb-1">
                              Discount Price (BDT) <span className="text-slate-400 font-normal">(Optional)</span>
                            </label>
                            <div className="relative">
                              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-[11px]">BDT</span>
                              <input
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="50.00"
                                value={detailModal.data.discount_price || ""}
                                onChange={(e) => setDetailModal(prev => ({
                                  ...prev,
                                  data: { ...prev.data, discount_price: e.target.value }
                                }))}
                                className="w-full pl-11 pr-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-medium focus:outline-none focus:ring-2 focus:ring-brand-purple"
                              />
                            </div>
                            {parseFloat(detailModal.data.discount_price || "0") > 0 && parseFloat(detailModal.data.price || "0") > parseFloat(detailModal.data.discount_price || "0") && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-600 mt-1">
                                <Sparkles className="w-3 h-3" />
                                Saves {calcDiscountPercent(detailModal.data.price || "0", detailModal.data.discount_price || "0")}% OFF
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        {detailModal.data.id && (
                          <button
                            type="button"
                            onClick={() => handleDeleteDetail(detailModal.data.id!)}
                            className="px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                          </button>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setDetailModal(prev => ({ ...prev, open: false }))}
                          className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl text-xs"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isSavingDetail}
                          className="px-5 py-2 font-bold bg-brand-purple text-white hover:bg-brand-purple-dark rounded-xl shadow-md disabled:opacity-50 text-xs"
                        >
                          {isSavingDetail ? "Saving..." : "Save Configuration"}
                        </button>
                      </div>
                    </div>
                  </form>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════
          MODAL 2: TEMPLATE NAMES REGISTRY & MANAGEMENT (CRUD + DROPDOWN + MANUAL)
      ════════════════════════════════════════════════════════════ */}
      {namesManagerModal.open && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 border border-slate-100 flex flex-col max-h-[90vh]">

            {/* Modal Header */}
            <div className="px-6 py-4.5 border-b border-slate-100 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-brand-purple flex items-center justify-center">
                  <Tags className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    Template Names Registry & Management
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Register new names, select from existing names, and manage template naming with zero data loss.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setNamesManagerModal(prev => ({ ...prev, open: false, editingId: null, editingText: "" }))}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
                title="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1 text-sm">

              {/* SECTION A: Register New Name (Manual Input) */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                    <PenLine className="w-3.5 h-3.5 text-brand-purple" />
                    Register New Template Name
                  </label>
                  <span className="text-[10px] text-slate-400 font-medium">Saves directly to backend registry</span>
                </div>

                <form onSubmit={handleAddNameInModal} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="e.g. Modern Minimalist, Executive ATS, Compact Clean"
                    value={namesManagerModal.newManualName}
                    onChange={(e) => setNamesManagerModal(prev => ({ ...prev, newManualName: e.target.value }))}
                    className="flex-1 px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-900 font-medium text-xs placeholder:text-slate-400"
                  />
                  <button
                    type="submit"
                    disabled={isAddingName || !namesManagerModal.newManualName.trim()}
                    className="px-4 py-2.5 bg-brand-purple hover:bg-brand-purple-dark text-white rounded-xl text-xs font-bold transition-all shadow-xs disabled:opacity-50 flex items-center gap-1.5 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{isAddingName ? "Adding..." : "+ Add Name"}</span>
                  </button>
                </form>
              </div>

              {/* SECTION B: Quick Select Dropdown */}
              <div className="p-4 bg-purple-50/50 rounded-2xl border border-purple-100 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                    <ListFilter className="w-3.5 h-3.5 text-brand-purple" />
                    Select from Existing Registered Names
                  </label>
                  <span className="text-[10px] font-bold text-brand-purple bg-purple-100/70 px-2 py-0.5 rounded-full">
                    {filteredRegistryNames.length} Available
                  </span>
                </div>

                <select
                  value={namesManagerModal.selectedNameId || ""}
                  onChange={(e) => {
                    const id = e.target.value ? Number(e.target.value) : null;
                    setNamesManagerModal(prev => ({ ...prev, selectedNameId: id }));
                  }}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple text-slate-900 font-medium text-xs cursor-pointer"
                >
                  <option value="">-- Choose a registered template name from dropdown --</option>
                  {filteredRegistryNames.map(n => {
                    const isLinked = apiDetails.some(d => d.template === n.id);
                    return (
                      <option key={n.id} value={n.id}>
                        {n.name} {isLinked ? "• (Assigned to Store Template)" : "• (Not assigned)"}
                      </option>
                    );
                  })}
                </select>

                {/* Selected Name Quick Info & Actions */}
                {namesManagerModal.selectedNameId && (() => {
                  const sel = apiNames.find(n => n.id === namesManagerModal.selectedNameId);
                  if (!sel) return null;
                  const linkedTemplates = apiDetails.filter(d => d.template === sel.id);
                  return (
                    <div className="p-3 bg-white rounded-xl border border-purple-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 text-xs">{sel.name}</span>
                          {linkedTemplates.length > 0 ? (
                            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                              Linked to {linkedTemplates.length} Template(s)
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded-full">
                              Not assigned
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {linkedTemplates.length > 0
                            ? `Active on: ${linkedTemplates.map(t => t.template_name || `Template #${t.id}`).join(", ")}`
                            : "Available to assign to any store template slot"}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setNamesManagerModal(prev => ({
                              ...prev,
                              editingId: sel.id,
                              editingText: sel.name
                            }));
                          }}
                          className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
                        >
                          <Edit3 className="w-3 h-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setNamesManagerModal(prev => ({ ...prev, open: false }));
                            handleOpenDetailModal();
                            setDetailModal(prev => ({
                              ...prev,
                              data: {
                                ...prev.data,
                                template: sel.id,
                                manualName: sel.name,
                                nameMode: "dropdown"
                              }
                            }));
                          }}
                          className="px-3 py-1.5 bg-brand-purple hover:bg-brand-purple-dark text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-xs transition-colors"
                        >
                          <Plus className="w-3 h-3" /> Assign to Template
                        </button>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* SECTION C: Registered Names Management Table (CRUD: Inline Edit & Safe Delete) */}
              <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-slate-900 text-xs">
                      All Registered Names ({filteredRegistryNames.length})
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      Edit names inline or safely delete without deleting template configurations.
                    </p>
                  </div>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Filter names..."
                      value={namesManagerModal.searchFilter}
                      onChange={(e) => setNamesManagerModal(prev => ({ ...prev, searchFilter: e.target.value }))}
                      className="h-8 pl-8 pr-3 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-brand-purple w-44"
                    />
                  </div>
                </div>

                <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
                  <div className="max-h-60 overflow-y-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500 sticky top-0 z-10">
                        <tr>
                          <th className="px-3.5 py-2.5">#</th>
                          <th className="px-3.5 py-2.5">Template Name</th>
                          <th className="px-3.5 py-2.5">Store Assignment</th>
                          <th className="px-3.5 py-2.5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {filteredRegistryNames.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-4 py-8 text-center text-slate-400 italic">
                              No registered template names found. Use the input above to add one.
                            </td>
                          </tr>
                        ) : (
                          filteredRegistryNames.map((item, idx) => {
                            const isEditing = namesManagerModal.editingId === item.id;
                            const isSelected = namesManagerModal.selectedNameId === item.id;
                            const linkedDetail = apiDetails.find(d => d.template === item.id);

                            return (
                              <tr
                                key={item.id}
                                className={`transition-colors ${isSelected ? "bg-purple-50/60" : "hover:bg-slate-50/80"
                                  }`}
                              >
                                <td className="px-3.5 py-2.5 font-mono text-slate-400 text-[11px] align-middle">
                                  {idx + 1}
                                </td>

                                <td className="px-3.5 py-2.5 align-middle">
                                  {isEditing ? (
                                    <div className="flex items-center gap-1.5">
                                      <input
                                        type="text"
                                        autoFocus
                                        value={namesManagerModal.editingText}
                                        onChange={(e) => setNamesManagerModal(prev => ({ ...prev, editingText: e.target.value }))}
                                        onKeyDown={(e) => {
                                          if (e.key === "Enter") handleSaveInlineEditName(item.id);
                                          if (e.key === "Escape") setNamesManagerModal(prev => ({ ...prev, editingId: null, editingText: "" }));
                                        }}
                                        className="px-2.5 py-1 bg-white border border-brand-purple rounded-lg text-xs font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-purple"
                                      />
                                      <button
                                        type="button"
                                        disabled={isUpdatingName}
                                        onClick={() => handleSaveInlineEditName(item.id)}
                                        className="p-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition-colors"
                                        title="Save Name"
                                      >
                                        <Check className="w-3 h-3" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setNamesManagerModal(prev => ({ ...prev, editingId: null, editingText: "" }))}
                                        className="p-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg transition-colors"
                                        title="Cancel"
                                      >
                                        <X className="w-3 h-3" />
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-2">
                                      <Tags className="w-3.5 h-3.5 text-brand-purple shrink-0" />
                                      <span className="font-bold text-slate-900">{item.name}</span>
                                      {isSelected && (
                                        <span className="text-[9px] font-bold text-brand-purple bg-purple-100 px-1.5 py-0.2 rounded-full">
                                          Selected
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </td>

                                <td className="px-3.5 py-2.5 align-middle">
                                  {linkedDetail ? (
                                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                      <span>
                                        {linkedDetail.is_free ? "Free Tier" : `${activeCurrency} ${parseFloat(linkedDetail.final_price || linkedDetail.price).toFixed(2)}`}
                                      </span>
                                    </span>
                                  ) : (
                                    <span className="text-[11px] text-slate-400 italic">Not assigned</span>
                                  )}
                                </td>

                                <td className="px-3.5 py-2.5 align-middle text-right">
                                  {!isEditing && (
                                    <div className="flex items-center justify-end gap-1">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setNamesManagerModal(prev => ({
                                            ...prev,
                                            editingId: item.id,
                                            editingText: item.name
                                          }));
                                        }}
                                        className="p-1.5 text-slate-400 hover:text-brand-purple hover:bg-slate-100 rounded-lg transition-colors"
                                        title="Edit Template Name"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteName(item.id, item.name)}
                                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Delete Template Name (Safe)"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end shrink-0">
              <button
                type="button"
                onClick={() => setNamesManagerModal(prev => ({ ...prev, open: false, editingId: null, editingText: "" }))}
                className="px-5 py-2 bg-brand-purple hover:bg-brand-purple-dark text-white rounded-xl text-xs font-bold transition-colors shadow-xs"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Live Interactive Preview Modals ── */}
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
          data={defaultT2Data}
          designSettings={defaultT2DesignSettings}
        />
      )}
      {previewTemplateId === 3 && (
        <>
          <PreviewModalT3
            isOpen={true}
            onClose={() => setPreviewTemplateId(null)}
            data={defaultT3Data}
            designSettings={defaultT3DesignSettings}
            sectionOrder={defaultT3Sections.map(s => s.id)}
            isAtsMode={true}
          />
          <div
            id="t3-shared-canvas"
            aria-hidden
            style={{ position: 'fixed', top: 0, left: 0, width: 794, opacity: 0, pointerEvents: 'none', zIndex: -1 }}
          >
            <ResumeCanvasT3
              data={defaultT3Data}
              sectionOrder={defaultT3Sections.map(s => s.id)}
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
