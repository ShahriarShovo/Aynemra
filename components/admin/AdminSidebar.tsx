"use client";
import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation"; 
import { logout } from '@/lib/apiClient';
import {
  ShoppingBag,
  LayoutTemplate,
  ExternalLink,
  LogOut,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Tags
} from "lucide-react";
import { useAdminToast } from "./AdminToastContext";

interface AdminSidebarProps {
  collapsed: boolean;
  setCollapsed: (v: boolean) => void;
  mobileOpen: boolean;
  setMobileOpen: (v: boolean) => void;
}

export default function AdminSidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { toast } = useAdminToast();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      toast('Signing out…', 'info');
    } catch {
      /* toast context may not be mounted — non-fatal */
    }
    await logout(); // revokes refresh token + clears tokens + redirects
  };

  const navItems = [
    {
      title: "Store Dashboard",
      href: "/admin",
      icon: ShoppingBag,
      exact: true
    },
    {
      title: "Manage Templates",
      href: "/admin/templates",
      icon: LayoutTemplate,
      exact: false // Not exact, so it stays active on sub-routes if any
    },
    {
      title: "Template Names",
      href: "/admin/template-names",
      icon: Tags,
      exact: true
    }
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 bg-[#0B0F19] text-slate-300 transition-all duration-300 flex flex-col border-r border-slate-800 ${collapsed ? "w-20" : "w-64"
          } ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
      >
        {/* Brand */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800">
          <Link href="/admin" className="flex items-center gap-2.5 overflow-hidden group">
            <div className="w-9 h-9 rounded-xl bg-brand-purple flex items-center justify-center text-white shadow-sm shrink-0">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div className="flex flex-col leading-tight">
                <span className="font-bold text-white text-base tracking-tight font-heading">
                  Aynemra <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-300 font-mono font-semibold border border-slate-700">ADMIN</span>
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Control Panel</span>
              </div>
            )}
          </Link>

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex w-7 h-7 rounded-lg items-center justify-center text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation */}
         <nav className="flex-1 p-3 space-y-1.5">
          {navItems.map((item) => {
            const isActive = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${isActive
                  ? "bg-brand-purple text-white shadow-sm"
                  : "text-slate-400 hover:text-slate-100 hover:bg-slate-900"
                  }`}
                title={collapsed ? item.title : undefined}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
                {!collapsed && <span>{item.title}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer actions */}
        <div className="p-3 pb-5 border-t border-slate-800 space-y-2">
          {!collapsed ? (
            <div className="space-y-1">
              <Link
                href="/dashboard"
                className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <span>Back to App</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </Link>

              <button
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition-colors disabled:opacity-50"
              >
                <span>{isSigningOut ? 'Signing out…' : 'Sign Out'}</span>
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <Link
                href="/dashboard"
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg"
                title="Back to App"
              >
                <ExternalLink className="w-4 h-4" />
              </Link>
              <button
                onClick={handleSignOut}
                disabled={isSigningOut}
                className="p-2 text-rose-400 hover:text-rose-300 hover:bg-slate-800 rounded-lg disabled:opacity-50"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}