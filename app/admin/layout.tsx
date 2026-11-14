"use client";
import React from "react";
import AdminHeader from "@/components/admin/AdminHeader";
import { AdminToastProvider } from "@/components/admin/AdminToastContext";
import { AdminConfirmProvider } from "@/components/admin/AdminConfirmContext";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminToastProvider>
      <AdminConfirmProvider>
        <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans selection:bg-brand-purple/20 selection:text-brand-purple">
          {/* Modern Top Navigation Bar */}
          <AdminHeader />

          {/* Full-width Centered Content Container */}
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
            <div className="space-y-8">
              {children}
            </div>
          </main>
        </div>
      </AdminConfirmProvider>
    </AdminToastProvider>
  );
}
