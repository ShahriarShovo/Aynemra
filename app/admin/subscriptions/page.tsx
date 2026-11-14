"use client";
import React, { useState, useEffect } from "react";
import {
  CreditCard,
  DollarSign,
  TrendingUp,
  Receipt,
  RotateCcw,
  CheckCircle,
  XCircle,
  Edit,
  Sparkles,
  Download,
  ShieldCheck,
  Check,
  ArrowUpRight
} from "lucide-react";
import { adminStore, PricingPlan, Transaction } from "@/lib/admin-store";
import { useAdminToast } from "@/components/admin/AdminToastContext";
import { useAdminConfirm } from "@/components/admin/AdminConfirmContext";

export default function AdminSubscriptionsPage() {
  const { toast } = useAdminToast();
  const { confirm } = useAdminConfirm();
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);

  const loadData = () => {
    setPlans(adminStore.getPlans());
    setTransactions(adminStore.getTransactions());
  };

  useEffect(() => {
    loadData();
    window.addEventListener("admin_store_updated", loadData);
    return () => window.removeEventListener("admin_store_updated", loadData);
  }, []);

  const totalSucceeded = transactions
    .filter((t) => t.status === "succeeded")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalRefunded = transactions
    .filter((t) => t.status === "refunded")
    .reduce((sum, t) => sum + t.amount, 0);

  const handleRefund = async (id: string, invoice: string, amount: number) => {
    const ok = await confirm({
      title: "Process Refund",
      message: `Issue full refund of $${amount.toFixed(2)} for ${invoice}? This action cannot be reversed.`,
      confirmText: "Issue Refund",
      isDestructive: true
    });
    if (ok) {
      adminStore.refundTransaction(id);
      toast(`Refund processed for ${invoice}`, "info");
    }
  };

  const handleSavePlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan) return;
    adminStore.updatePlan(editingPlan.id, editingPlan);
    toast(`Plan "${editingPlan.name}" updated!`, "success");
    setEditingPlan(null);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
            Billing, Pricing Plans & Ledger
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Configure subscription tiers, adjust quotas, and track transaction invoices.
          </p>
        </div>
      </div>

      {/* Financial Overview KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Revenue Collected</span>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            ${totalSucceeded.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-emerald-600 font-semibold flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> +28.4% vs last cycle
          </p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Annual Run Rate (ARR)</span>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            ${(totalSucceeded * 12).toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-500">Projected based on active Pro & Enterprise</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Invoices</span>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            {transactions.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Stripe & Apple Pay Gateways</p>
        </div>

        <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Refunds Issued</span>
          <p className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 font-heading">
            ${totalRefunded.toFixed(2)}
          </p>
          <p className="mt-1 text-xs text-slate-500">&lt; 2.5% refund rate</p>
        </div>
      </div>

      {/* Subscription Pricing Tier Editor */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 font-heading">
            Active Pricing & Quota Tiers
          </h3>
          <span className="text-xs text-slate-500">Click "Edit Tier" to adjust monthly/annual fees and limits</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((p) => (
            <div
              key={p.id}
              className={`p-6 rounded-2xl bg-white border flex flex-col justify-between transition-shadow hover:shadow-lg ${
                p.isPopular ? "border-brand-purple shadow-purple-100 shadow-md ring-1 ring-brand-purple/20" : "border-slate-200"
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-slate-900 text-base">{p.name}</h4>
                  {p.badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-purple/10 text-brand-purple border border-brand-purple/20">
                      {p.badge}
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold text-slate-900 font-heading">
                    ${p.priceMonthly}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">/ month</span>
                  {p.priceYearly > 0 && (
                    <span className="text-[11px] text-emerald-600 font-bold ml-2">
                      (${p.priceYearly}/yr)
                    </span>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs">
                  <div className="flex items-center justify-between font-semibold text-slate-700">
                    <span>Resumes Allowed:</span>
                    <span className="font-mono text-brand-purple">
                      {p.quotaResumes > 1000 ? "Unlimited" : p.quotaResumes}
                    </span>
                  </div>
                  <div className="flex items-center justify-between font-semibold text-slate-700">
                    <span>AI Tokens / Credits:</span>
                    <span className="font-mono text-emerald-600">{p.aiCredits}</span>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Included Features:</span>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {p.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-brand-green shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-slate-100">
                <button
                  onClick={() => setEditingPlan({ ...p })}
                  className="w-full py-2 px-3 rounded-xl border border-slate-200 hover:border-brand-purple text-slate-700 hover:text-brand-purple text-xs font-bold transition-colors flex items-center justify-center gap-1.5"
                >
                  <Edit className="w-3.5 h-3.5" /> Edit Tier Parameters
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Transaction & Invoices Ledger */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 font-heading">
            Customer Invoices & Payment Ledger
          </h3>
          <span className="text-xs text-slate-500">{transactions.length} records in database</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="p-4">Invoice #</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Subscription Plan</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment Method</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Date</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((txn) => (
                  <tr key={txn.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 font-mono font-bold text-slate-900">
                      {txn.invoiceNumber}
                    </td>
                    <td className="p-4">
                      <p className="font-bold text-slate-800">{txn.customerName}</p>
                      <p className="text-[11px] text-slate-400 font-mono">{txn.customerEmail}</p>
                    </td>
                    <td className="p-4 font-medium text-slate-700">
                      {txn.plan}
                    </td>
                    <td className="p-4 font-bold text-slate-900 font-mono">
                      ${txn.amount.toFixed(2)}
                    </td>
                    <td className="p-4 text-slate-600">
                      {txn.paymentMethod}
                    </td>
                    <td className="p-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          txn.status === "succeeded"
                            ? "bg-emerald-50 text-emerald-700"
                            : txn.status === "refunded"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-rose-50 text-rose-700"
                        }`}
                      >
                        {txn.status}
                      </span>
                    </td>
                    <td className="p-4 text-slate-400 font-mono text-[11px]">
                      {txn.date}
                    </td>
                    <td className="p-4 text-right">
                      {txn.status === "succeeded" ? (
                        <button
                          onClick={() => handleRefund(txn.id, txn.invoiceNumber, txn.amount)}
                          className="px-2.5 py-1 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-50 text-[11px] font-semibold transition-colors flex items-center gap-1 ml-auto"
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

      {/* Edit Plan Modal */}
      {editingPlan && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 font-heading">
                Edit Tier: {editingPlan.name}
              </h3>
              <button
                onClick={() => setEditingPlan(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSavePlan} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Monthly Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editingPlan.priceMonthly}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, priceMonthly: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Yearly Price ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editingPlan.priceYearly}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, priceYearly: parseFloat(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Resumes Quota Limit</label>
                  <input
                    type="number"
                    value={editingPlan.quotaResumes}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, quotaResumes: parseInt(e.target.value) || 1 })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">AI Tokens / Credits</label>
                  <input
                    type="number"
                    value={editingPlan.aiCredits}
                    onChange={(e) =>
                      setEditingPlan({ ...editingPlan, aiCredits: parseInt(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Features (one per line)</label>
                <textarea
                  rows={4}
                  value={editingPlan.features.join("\n")}
                  onChange={(e) =>
                    setEditingPlan({
                      ...editingPlan,
                      features: e.target.value.split("\n").filter(Boolean)
                    })
                  }
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPlan(null)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 font-bold bg-brand-purple text-white hover:bg-brand-purple-dark rounded-xl shadow-md"
                >
                  Save Tier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
