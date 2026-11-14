"use client";
import React, { useState, useEffect } from "react";
import { Plus, Edit, Trash2, LayoutTemplate } from "lucide-react";
import { fetchClient } from "@/lib/apiClient";
import { useAdminToast } from "@/components/admin/AdminToastContext";
import { useAdminConfirm } from "@/components/admin/AdminConfirmContext";

interface ApiTemplateName {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
}

export default function AdminTemplateNamesPage() {
  const { toast } = useAdminToast();
  const { confirm } = useAdminConfirm();
  const [names, setNames] = useState<ApiTemplateName[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingName, setEditingName] = useState<Partial<ApiTemplateName>>({ name: "" });

  const loadNames = async () => {
    setIsLoading(true);
    try {
      const data = await fetchClient<ApiTemplateName[]>("product/template-names/");
      setNames(data);
    } catch (error: any) {
      toast("Failed to load Template Names", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadNames();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    const isEdit = !!editingName.id;

    try {
      const url = isEdit 
        ? `product/template-names/${editingName.id}/` 
        : `product/template-names/`;

      await fetchClient(url, {
        method: isEdit ? "PATCH" : "POST",
        body: JSON.stringify({ name: editingName.name })
      });

      toast(`Template Name ${isEdit ? "updated" : "created"}!`, "success");
      setIsModalOpen(false);
      loadNames();
    } catch (error: any) {
      toast(error.message || "Failed to save Template Name", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    const ok = await confirm({
      title: "Delete Template Name",
      message: "Are you sure? Deleting a Template Name might break existing pricing details linked to it.",
      confirmText: "Delete Name",
      isDestructive: true
    });
    if (!ok) return;
    try {
      await fetchClient(`product/template-names/${id}/`, { method: "DELETE" });
      toast("Template Name deleted", "success");
      loadNames();
    } catch (error: any) {
      toast(error.message || "Failed to delete", "error");
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 font-heading">
            Manage Template Names
          </h2>
          <p className="text-sm text-slate-500">
            These are the core categories/styles available for pricing.
          </p>
        </div>
        <button
          onClick={() => { setEditingName({ name: "" }); setIsModalOpen(true); }}
          className="px-4 py-2 bg-brand-purple text-white text-sm font-bold rounded-xl hover:bg-brand-purple-dark transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add New Name
        </button>
      </div>

      {/* Table List */}
      {isLoading ? (
        <div className="text-center py-10">Loading...</div>
      ) : names.length === 0 ? (
        <div className="text-center py-10 text-slate-500 bg-slate-50 rounded-xl border border-slate-200 border-dashed">
          No Template Names found. Click "Add New Name" to create one.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Slug</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {names.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-mono text-slate-500">{item.id}</td>
                  <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-2">
                    <LayoutTemplate className="w-4 h-4 text-brand-purple" />
                    {item.name}
                  </td>
                  <td className="px-6 py-4 font-mono text-xs text-slate-400 max-w-[200px] truncate">
                    {item.slug}
                  </td>
                  <td className="px-6 py-4 flex items-center justify-end gap-2">
                    <button
                      onClick={() => { setEditingName(item); setIsModalOpen(true); }}
                      className="p-2 text-slate-400 hover:text-brand-purple hover:bg-brand-purple/10 rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between">
              <h3 className="font-bold text-slate-900">{editingName.id ? "Edit Template Name" : "New Template Name"}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700">✕</button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4 text-sm">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Template Name</label>
                <input
                  type="text" required placeholder="e.g. Minimalist, Modern Pro"
                  value={editingName.name || ""}
                  onChange={(e) => setEditingName({ ...editingName, name: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-purple"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end gap-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 font-semibold text-slate-600 hover:bg-slate-100 rounded-xl">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-5 py-2 font-bold bg-brand-purple text-white hover:bg-brand-purple-dark rounded-xl shadow-md disabled:opacity-50">
                  {isSaving ? "Saving..." : "Save"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}