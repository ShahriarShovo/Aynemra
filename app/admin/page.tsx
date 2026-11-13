"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  DollarSign,
  TrendingUp,
  CreditCard,
  LayoutTemplate,
  CheckCircle,
  RotateCcw,
  Edit,
  Plus,
  ExternalLink,
  Star,
  Sparkles,
  Search,
  Check,
  Globe,
  Sliders,
  Eye,
  FileText
} from "lucide-react";
import {
  adminStore,
  TemplateItem,
  Transaction,
  CurrencyCode,
  REGIONAL_CURRENCIES,
  formatRegionalPrice
} from "@/lib/admin-store";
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

export default function AdminModernDashboardPage() {
  const { toast } = useAdminToast();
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

  // Modals state
  const [editingTemplate, setEditingTemplate] = useState<TemplateItem | null>(null);
  const [previewTemplateId, setPreviewTemplateId] = useState<number | null>(null);

  const loadData = () => {
    setCurrency(adminStore.getActiveCurrency());
    setTemplates(adminStore.getTemplates());
    setTransactions(adminStore.getTransactions());
    setPaywallConfig(adminStore.getDownloadPrice());
  };

  useEffect(() => {
    loadData();
    window.addEventListener("admin_store_updated", loadData);
    return () => window.removeEventListener("admin_store_updated", loadData);
  }, []);

  const currencyConf = REGIONAL_CURRENCIES[currency] || REGIONAL_CURRENCIES.USD;

  // Template actions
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

  const handleSaveTemplateEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplate) return;
    adminStore.updateTemplate(editingTemplate.id, editingTemplate);
    toast(`Template "${editingTemplate.name}" updated!`, "success");
    setEditingTemplate(null);
  };

  // Paywall Pricing Save
  const handleSavePricing = (e: React.FormEvent) => {
    e.preventDefault();
    adminStore.setDownloadPrice(paywallConfig);
    toast(`Updated paywall pricing! Base: $${paywallConfig.baseUsd}, Promo: $${paywallConfig.promoUsd}`, "success");
  };


  const handleRefund = (id: string, invoice: string, amount: number) => {
    if (confirm(`Issue refund for ${invoice}?`)) {
      adminStore.refundTransaction(id);
      toast(`Refund processed for ${invoice}`, "info");
    }
  };

  // Filtered transactions
  const filteredTxns = transactions.filter((t) => {
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesSearch =
      t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  // Calculate totals in USD, converted to regional currency
  const totalRevenueUsd = transactions
    .filter((t) => t.status === "succeeded")
    .reduce((sum, t) => sum + t.amount, 0);

  const completedDownloadsCount = transactions.filter(
    (t) => t.status === "succeeded"
  ).length;

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 font-heading">
            Purchases & Store Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Monitor paid resume downloads, regional paywall pricing, and template availability.
          </p>
        </div>
      </div>

      {/* Regional KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Revenue */}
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

        {/* Paid Downloads */}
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

        {/* Templates Active */}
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
              All Online
            </span>
            <span className="text-xs text-slate-400">1 Free • 2 Pro Designs</span>
          </div>
        </div>

        {/* Average Conversion */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between h-full">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Download Conversion</span>
            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600 shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="my-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading tracking-tight block">
              19.4%
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2 py-0.5 rounded-full flex items-center shrink-0">
              <TrendingUp className="w-3 h-3 mr-0.5" /> +3.1%
            </span>
            <span className="text-xs text-slate-400">checkout conversion</span>
          </div>
        </div>
      </div>

      {/* ── Section 1: Manage the Three Core Templates ── */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 font-heading flex items-center gap-2">
              <LayoutTemplate className="w-5 h-5 text-brand-purple" />
              The Three Core Templates
            </h3>
            <p className="text-xs text-slate-500">
              Directly control template availability, access tiers (Free vs Pro), and ATS scoring
            </p>
          </div>

          {/* Quick link button to Template & Pricing Manager */}
          <Link
            href="/admin/templates"
            className="inline-flex items-center gap-2 px-4 py-2 bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold rounded-xl transition-all shadow-sm"
          >
            <span>Manage Categories, Names & Discounts</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {templates.slice(0, 3).map((tpl, index) => {
            const templateNumber = index + 1;
            const isActive = tpl.status === "active";
            const isPro = tpl.isPremium;

            return (
              <div
                key={tpl.id}
                className={`bg-white rounded-2xl border transition-all duration-300 flex flex-col overflow-hidden shadow-xs hover:shadow-md ${
                  isActive ? "border-slate-200" : "border-slate-300 opacity-80"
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
                      {isPro ? "Pro Only" : "Free"}
                    </span>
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
                      onClick={() => setEditingTemplate({ ...tpl })}
                      className="w-full py-2 px-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Edit className="w-3.5 h-3.5 text-slate-300" /> Edit Details
                    </button>
                  </div>
                </div>

                {/* Content & Direct Toggles */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-brand-purple">
                      Template {templateNumber} • {tpl.category}
                    </span>
                    <h4 className="font-bold text-slate-900 text-base leading-snug mt-0.5">
                      {tpl.name}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2 min-h-[2.5rem] leading-relaxed">
                      {tpl.description}
                    </p>

                    <div className="mt-3 flex items-center gap-2 text-xs text-slate-500">
                      <TrendingUp className="w-3.5 h-3.5 text-slate-400" />
                      <span><strong>{tpl.totalUses.toLocaleString()}</strong> resumes built</span>
                    </div>
                  </div>

                  {/* Direct Toggle Controls */}
                  <div className="pt-3 border-t border-slate-100 space-y-2.5">
                    {/* Status Toggle */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700">Online Status</span>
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
                      <span className="text-xs font-semibold text-slate-700">Requires Pro Upgrade</span>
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

                  {/* Actions footer */}
                  <div className="pt-2 flex items-center gap-2">
                    <Link
                      href={`/builder/${tpl.slug}`}
                      target="_blank"
                      className="flex-1 text-center py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                    >
                      <ExternalLink className="w-3 h-3 text-slate-500" /> Test Builder
                    </Link>

                    <button
                      onClick={() => setEditingTemplate({ ...tpl })}
                      className="py-2 px-3 rounded-xl border border-slate-200 hover:border-brand-purple text-slate-700 hover:text-brand-purple text-xs font-semibold transition-colors flex items-center justify-center gap-1"
                    >
                      <Edit className="w-3 h-3 text-slate-500" /> Edit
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
            {/* Base USD Price */}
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

            {/* Promotional Deal Price */}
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

            {/* Regional Conversion Preview Matrix */}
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

          {/* Form Action Row */}
          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500">
                Live prices update instantly in all 3 builder download modals and SSLCommerz checkout.
              </span>
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-lg shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                SSLCommerz Active (Sandbox)
              </span>
            </div>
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
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          txn.status === "succeeded"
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

            <form onSubmit={handleSaveTemplateEdit} className="p-6 space-y-4 text-xs">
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
