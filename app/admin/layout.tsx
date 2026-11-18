"use client";
import React, { useEffect } from "react";
import AdminHeader from "@/components/admin/AdminHeader";
import { AdminToastProvider, useAdminToast } from "@/components/admin/AdminToastContext";
import { AdminConfirmProvider } from "@/components/admin/AdminConfirmContext";

// Inner component so it can use the toast context
function AdminLayoutInner({ children }: { children: React.ReactNode }) {
  const { toast } = useAdminToast();

  useEffect(() => {
    const handleSessionExpired = () => {
      toast("Your session has expired. Redirecting to login...", "warning");
    };
    window.addEventListener("auth-session-expired", handleSessionExpired);
    return () => window.removeEventListener("auth-session-expired", handleSessionExpired);
  }, [toast]);

  return (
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
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminToastProvider>
      <AdminConfirmProvider>
        <AdminLayoutInner>
          {children}
        </AdminLayoutInner>
      </AdminConfirmProvider>
    </AdminToastProvider>
  );
}
