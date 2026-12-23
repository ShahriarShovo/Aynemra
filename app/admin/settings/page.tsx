"use client";
import React, { useState, useEffect } from "react";
import {
  Save,
  RotateCcw,
  Download,
  Upload,
  Globe,
  History
} from "lucide-react";
import { adminStore, SystemSettings, AuditLog } from "@/lib/admin-store";
import { useAdminToast } from "@/components/admin/AdminToastContext";
import { useAdminConfirm } from "@/components/admin/AdminConfirmContext";

export default function AdminSettingsPage() {
  const { toast } = useAdminToast();
  const { confirm } = useAdminConfirm();
  const [settings, setSettings] = useState<SystemSettings>(() =>
    adminStore.getSettings()
  );

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() =>
    adminStore.getAuditLogs()
  );
  const [importJson, setImportJson] = useState("");
  const [showImportModal, setShowImportModal] = useState(false);

  useEffect(() => {
    const loadData = () => {
      setSettings(adminStore.getSettings());
      setAuditLogs(adminStore.getAuditLogs());
    };

    window.addEventListener("admin_store_updated", loadData);

    return () => {
      window.removeEventListener("admin_store_updated", loadData);
    };
  }, []);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    adminStore.updateSettings(settings);
    toast("Platform settings saved successfully!", "success");
  };

  const handleResetDefaults = async () => {
    const ok = await confirm({
      title: "Reset Platform Settings",
      message: "Reset all platform mock data and settings to initial factory state? This cannot be undone.",
      confirmText: "Reset to Factory",
      isDestructive: true
    });
    if (ok) {
      adminStore.resetToDefaults();
      toast("Platform restored to default factory state", "info");
    }
  };

  const handleExportBackup = () => {
    const jsonStr = adminStore.exportAllDataJSON();
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aynemra-backup-${new Date().toISOString().split("T")[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("Full platform backup exported as JSON", "success");
  };

  const handleImportBackup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importJson.trim()) return;

    const ok = adminStore.importDataJSON(importJson);
    if (ok) {
      toast("Platform backup restored successfully!", "success");
      setShowImportModal(false);
      setImportJson("");
    } else {
      toast("Failed to parse backup JSON. Please check format.", "error");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
            Platform Configuration & Audit Trail
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Control platform switches, system policies, database backups, and security audit logs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportBackup}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm transition-colors"
          >
            <Download className="w-4 h-4 text-slate-500" /> Export Backup
          </button>
          <button
            onClick={() => setShowImportModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm transition-colors"
          >
            <Upload className="w-4 h-4 text-slate-500" /> Restore Backup
          </button>
        </div>
      </div>

      {/* Settings Form */}
      <form onSubmit={handleSaveSettings} className="space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
            <Globe className="w-4 h-4 text-brand-purple" /> General Platform Configuration
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Platform Name
              </label>
              <input
                type="text"
                value={settings.platformName}
                onChange={(e) =>
                  setSettings({ ...settings, platformName: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple/20 focus:border-brand-purple"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Support Email Address
              </label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) =>
                  setSettings({ ...settings, supportEmail: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple/20 focus:border-brand-purple"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Base Currency
              </label>
              <select
                value={settings.currency}
                onChange={(e) =>
                  setSettings({ ...settings, currency: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none"
              >
                <option value="BDT">BDT (৳)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4 border-t border-slate-100">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Default Free PDF Export Limit
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={settings.freeExportQuota}
                onChange={(e) =>
                  setSettings({ ...settings, freeExportQuota: parseInt(e.target.value) || 1 })
                }
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Number of resumes free users can export before prompting upgrade.
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                ATS Engine Core Version
              </label>
              <input
                type="text"
                value={settings.atsEngineVersion}
                onChange={(e) =>
                  setSettings({ ...settings, atsEngineVersion: e.target.value })
                }
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Algorithm model version utilized for resume scoring.
              </span>
            </div>
          </div>

          {/* Feature Toggles */}
          <div className="pt-4 border-t border-slate-100 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              System Feature Switches
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer hover:bg-slate-50 transition-colors">
                <input
                  type="checkbox"
                  checked={settings.allowSignups}
                  onChange={(e) =>
                    setSettings({ ...settings, allowSignups: e.target.checked })
                  }
                  className="mt-0.5 rounded text-brand-purple focus:ring-brand-purple"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Allow Public Signups
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Enable or disable new user registration on the landing page.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer hover:bg-slate-50 transition-colors">
                <input
                  type="checkbox"
                  checked={settings.maintenanceMode}
                  onChange={(e) =>
                    setSettings({ ...settings, maintenanceMode: e.target.checked })
                  }
                  className="mt-0.5 rounded text-rose-600 focus:ring-rose-600"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Maintenance Mode
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Show maintenance screen to all non-admin visitors.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer hover:bg-slate-50 transition-colors">
                <input
                  type="checkbox"
                  checked={settings.emailNotifications}
                  onChange={(e) =>
                    setSettings({ ...settings, emailNotifications: e.target.checked })
                  }
                  className="mt-0.5 rounded text-brand-purple focus:ring-brand-purple"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Email Notifications
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Dispatch transactional confirmation emails for subscriptions.
                  </span>
                </div>
              </label>

              <label className="flex items-start gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer hover:bg-slate-50 transition-colors">
                <input
                  type="checkbox"
                  checked={settings.autoApproveTemplates}
                  onChange={(e) =>
                    setSettings({ ...settings, autoApproveTemplates: e.target.checked })
                  }
                  className="mt-0.5 rounded text-brand-purple focus:ring-brand-purple"
                />
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Auto-Publish New Templates
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Automatically make new templates available upon creation.
                  </span>
                </div>
              </label>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset All Data to Initial Factory State
            </button>

            <button
              type="submit"
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold shadow-md shadow-brand-purple/20 transition-all"
            >
              <Save className="w-4 h-4" /> Save Configuration
            </button>
          </div>
        </div>
      </form>

      {/* Security & Audit Trail Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900 font-heading flex items-center gap-2">
              <History className="w-4 h-4 text-brand-purple" /> System Audit Trail
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Immutable log of administrative events and state alterations.
            </p>
          </div>
          <span className="text-xs font-mono font-bold text-slate-400">
            {auditLogs.length} logged events
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="p-3">Action Event</th>
                <th className="p-3">Target Object</th>
                <th className="p-3">Admin</th>
                <th className="p-3">IP Address</th>
                <th className="p-3">Details</th>
                <th className="p-3 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3 font-mono font-bold text-slate-900">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {log.action}
                    </span>
                  </td>
                  <td className="p-3 font-semibold text-slate-800">
                    {log.target}
                  </td>
                  <td className="p-3 text-slate-600">
                    {log.adminName}
                  </td>
                  <td className="p-3 text-slate-400 font-mono text-[11px]">
                    {log.ipAddress}
                  </td>
                  <td className="p-3 text-slate-500 max-w-xs truncate">
                    {log.details}
                  </td>
                  <td className="p-3 text-right text-slate-400 font-mono text-[11px]">
                    {log.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Restore Backup Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 font-heading">
                Restore Database Backup
              </h3>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleImportBackup} className="p-6 space-y-4">
              <p className="text-xs text-slate-500">
                Paste your exported Aynemra JSON backup string below to restore platform state.
              </p>

              <textarea
                rows={8}
                required
                value={importJson}
                onChange={(e) => setImportJson(e.target.value)}
                placeholder='{"users": [...], "templates": [...]}'
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono focus:outline-none"
              />

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-brand-purple text-white hover:bg-brand-purple-dark rounded-xl shadow-md"
                >
                  Restore Backup
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
