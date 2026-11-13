"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logout } from '@/lib/apiClient';
import {
  ExternalLink,
  LogOut,
  Globe,
  Sparkles,
  ChevronDown,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  Tags,
  FolderPlus,
  DollarSign
} from "lucide-react";
import { AccoladeIcon } from "@/app/(landing)/components/LogoIcon";
import {
  adminStore,
  REGIONAL_CURRENCIES,
  CurrencyCode,
  detectUserCurrency
} from "@/lib/admin-store";
import { useAdminToast } from "./AdminToastContext";

interface AdminHeaderProps {
  collapsed?: boolean;
  setMobileOpen?: (v: boolean) => void;
}

export default function AdminHeader({}: AdminHeaderProps = {}) {
  const pathname = usePathname();
  const { toast } = useAdminToast();
  const [activeCurrency, setActiveCurrency] = useState<CurrencyCode>("USD");
  const [currencyDropdownOpen, setCurrencyDropdownOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    setActiveCurrency(adminStore.getActiveCurrency());
    const onStoreUpdate = () => {
      setActiveCurrency(adminStore.getActiveCurrency());
    };
    window.addEventListener("admin_store_updated", onStoreUpdate);
    return () => window.removeEventListener("admin_store_updated", onStoreUpdate);
  }, []);

  const handleSelectCurrency = (code: CurrencyCode) => {
    adminStore.setActiveCurrency(code);
    setActiveCurrency(code);
    setCurrencyDropdownOpen(false);
    toast(`Regional currency updated to ${REGIONAL_CURRENCIES[code].label}`, "info");
  };

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      toast("Signing out…", "info");
    } catch {
      /* non-fatal */
    }
    await logout(); // This revokes the token, clears storage, and redirects
  };

  const currentConf = REGIONAL_CURRENCIES[activeCurrency] || REGIONAL_CURRENCIES.USD;

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        {/* Left: Brand Identity with Official Project Logo & Admin Badge */}
        <div className="flex items-center gap-6">
          <Link href="/admin" className="flex items-center gap-2.5 group">
            <AccoladeIcon className="w-8 h-8 shrink-0 group-hover:scale-105 transition-transform" />
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-slate-900 text-xl tracking-tight font-heading">
                Aynem<span className="text-brand-purple">ra</span>
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-md bg-purple-50 text-brand-purple font-mono font-bold border border-purple-200">
                ADMIN
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden sm:flex items-center gap-1">
            <Link
              href="/admin"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                pathname === "/admin"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Overview</span>
            </Link>

            <Link
              href="/admin/templates"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                pathname.startsWith("/admin/templates")
                  ? "bg-brand-purple text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <LayoutTemplate className="w-3.5 h-3.5" />
              <span>Templates & Pricing</span>
            </Link>
          </nav>
        </div>

        {/* Right: Regional Currency Switcher, Back to App & User Profile */}
        <div className="flex items-center gap-3">
          {/* Regional Currency Dropdown */}
          <div className="relative">
            <button
              onClick={() => setCurrencyDropdownOpen(!currencyDropdownOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold shadow-xs transition-colors"
              title="Change regional display currency"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span>{currentConf.code} ({currentConf.symbol})</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </button>

            {currencyDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-1.5 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  Select Regional Currency
                </div>
                {Object.values(REGIONAL_CURRENCIES).map((c) => (
                  <button
                    key={c.code}
                    onClick={() => handleSelectCurrency(c.code)}
                    className={`w-full text-left px-3 py-2 text-xs font-semibold flex items-center justify-between hover:bg-slate-50 transition-colors ${
                      activeCurrency === c.code
                        ? "text-brand-purple bg-purple-50 font-bold"
                        : "text-slate-700"
                    }`}
                  >
                    <span>{c.label}</span>
                    <span className="font-mono font-bold text-slate-500">{c.symbol}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Back to User Dashboard */}
          <Link
            href="/dashboard"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-colors"
          >
            <span>Back to App</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </Link>

          {/* User Profile & Sign out */}
          <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
            <div className="w-8 h-8 rounded-full bg-brand-purple/10 text-brand-purple flex items-center justify-center font-bold text-xs ring-1 ring-brand-purple/30">
              AD
            </div>
            <div className="hidden md:flex flex-col text-left leading-tight">
              <span className="text-xs font-bold text-slate-900">Admin</span>
              <span className="text-[10px] text-slate-400 font-mono">admin@aynemra.com</span>
            </div>

            <button
              onClick={handleSignOut}
              disabled={isSigningOut}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors ml-1 disabled:opacity-50"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}