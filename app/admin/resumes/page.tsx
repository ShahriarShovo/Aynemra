"use client";
import React, { useState, useEffect } from "react";
import {
  FileText,
  Search,
  Filter,
  ShieldAlert,
  ShieldCheck,
  Eye,
  Trash2,
  Download,
  AlertTriangle,
  CheckCircle,
  ExternalLink,
  Sparkles,
  BarChart2
} from "lucide-react";
import { adminStore, ResumeDoc } from "@/lib/admin-store";
import { useAdminToast } from "@/components/admin/AdminToastContext";
import { useAdminConfirm } from "@/components/admin/AdminConfirmContext";

export default function AdminResumesPage() {
  const { toast } = useAdminToast();
  const { confirm } = useAdminConfirm();
  const [resumes, setResumes] = useState<ResumeDoc[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedResume, setSelectedResume] = useState<ResumeDoc | null>(null);

  const loadResumes = () => {
    setResumes(adminStore.getResumes());
  };

  useEffect(() => {
    loadResumes();
    window.addEventListener("admin_store_updated", loadResumes);
    return () => window.removeEventListener("admin_store_updated", loadResumes);
  }, []);

  const filtered = resumes.filter((r) => {
    const matchesSearch =
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.userEmail.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || r.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleToggleFlag = (id: string, title: string) => {
    const updated = adminStore.toggleResumeFlag(id);
    if (updated) {
      if (updated.status === "flagged") {
        toast(`Resume "${title}" flagged for policy review`, "warning");
      } else {
        toast(`Resume "${title}" unflagged & approved`, "success");
      }
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const ok = await confirm({
      title: "Delete Resume",
      message: `Permanently remove resume document "${title}"? This cannot be undone.`,
      confirmText: "Delete Resume",
      isDestructive: true
    });
    if (ok) {
      adminStore.deleteResume(id);
      toast(`Deleted resume "${title}"`, "info");
      if (selectedResume?.id === id) setSelectedResume(null);
    }
  };

  const handleMockDownload = (r: ResumeDoc) => {
    toast(`Initiating secure PDF download for "${r.title}"`, "info");
  };

  const flaggedCount = resumes.filter((r) => r.status === "flagged").length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
            Resume Documents & Moderation
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Monitor user resumes, inspect ATS compatibility scores, and enforce platform safety policies.
          </p>
        </div>

        {flaggedCount > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold">
            <ShieldAlert className="w-4 h-4 text-rose-600" />
            <span>{flaggedCount} Document(s) Flagged</span>
          </div>
        )}
      </div>

      {/* Filters and Search */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by resume title, candidate name, or email..."
            className="w-full h-9 pl-9 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple/20 focus:border-brand-purple"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="flagged">Flagged</option>
          </select>
        </div>
      </div>

      {/* Resumes Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3.5 align-middle">Resume Title</th>
                <th className="px-4 py-3.5 align-middle">Candidate / Author</th>
                <th className="px-4 py-3.5 align-middle">Template Engine</th>
                <th className="px-4 py-3.5 align-middle">Completeness</th>
                <th className="px-4 py-3.5 align-middle">ATS Score</th>
                <th className="px-4 py-3.5 align-middle">Status</th>
                <th className="px-4 py-3.5 align-middle">Updated</th>
                <th className="px-4 py-3.5 align-middle text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((res) => (
                <tr key={res.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="px-4 py-3.5 align-middle">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-purple-50 flex items-center justify-center text-brand-purple shrink-0">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 truncate leading-snug max-w-xs">
                          {res.title}
                        </p>
                        <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                          {res.views} views • {res.downloads} downloads
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <p className="font-semibold text-slate-800">{res.userName}</p>
                    <p className="text-[11px] text-slate-400 font-mono">{res.userEmail}</p>
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                      {res.templateName}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <div className="flex items-center gap-2 max-w-[100px]">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${res.completeness}%` }}
                        />
                      </div>
                      <span className="font-bold text-slate-600 font-mono text-[10px]">
                        {res.completeness}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <span
                      className={`inline-flex items-center gap-1 font-mono font-bold px-2 py-0.5 rounded-full text-[11px] ${
                        res.atsScore >= 90
                          ? "bg-emerald-50 text-emerald-700"
                          : res.atsScore >= 70
                          ? "bg-amber-50 text-amber-700"
                          : "bg-rose-50 text-rose-700"
                      }`}
                    >
                      {res.atsScore}%
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        res.status === "published"
                          ? "bg-emerald-50 text-emerald-700"
                          : res.status === "flagged"
                          ? "bg-rose-100 text-rose-800 border border-rose-200"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {res.status === "flagged" && <AlertTriangle className="w-3 h-3 text-rose-600" />}
                      {res.status}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-middle text-slate-400 font-mono text-[11px]">
                    {res.updatedAt}
                  </td>
                  <td className="px-4 py-3.5 align-middle text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        onClick={() => setSelectedResume(res)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-purple hover:bg-slate-100 transition-colors"
                        title="View Resume Summary"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleToggleFlag(res.id, res.title)}
                        className={`p-1.5 rounded-lg transition-colors ${
                          res.status === "flagged"
                            ? "text-rose-600 hover:bg-rose-100"
                            : "text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        }`}
                        title={res.status === "flagged" ? "Unflag & Approve" : "Flag Inappropriate"}
                      >
                        <ShieldAlert className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleMockDownload(res)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                        title="Download PDF"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(res.id, res.title)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                        title="Delete Document"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700">No resumes match filter</p>
            <p className="text-xs text-slate-400 mt-1">Try searching for a different title or user.</p>
          </div>
        )}
      </div>

      {/* Resume Details Modal */}
      {selectedResume && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 font-heading">
                Document Details
              </h3>
              <button
                onClick={() => setSelectedResume(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                <p className="text-base font-bold text-slate-900 font-heading">{selectedResume.title}</p>
                <div className="flex items-center gap-3 text-slate-500">
                  <span>Author: <strong className="text-slate-800">{selectedResume.userName}</strong></span>
                  <span>Email: <strong className="text-slate-800">{selectedResume.userEmail}</strong></span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-400 uppercase tracking-wider font-bold text-[10px]">ATS Rating</span>
                  <p className="text-lg font-bold text-brand-purple font-mono mt-1">{selectedResume.atsScore}% Compatible</p>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-400 uppercase tracking-wider font-bold text-[10px]">Completeness</span>
                  <p className="text-lg font-bold text-emerald-600 font-mono mt-1">{selectedResume.completeness}% Full</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-400 uppercase tracking-wider font-bold text-[10px]">Template Engine</span>
                  <p className="font-bold text-slate-800 mt-1">{selectedResume.templateName}</p>
                </div>
                <div className="p-3 rounded-xl border border-slate-200 bg-white">
                  <span className="text-slate-400 uppercase tracking-wider font-bold text-[10px]">Moderation Status</span>
                  <p className={`font-bold mt-1 uppercase ${selectedResume.status === 'flagged' ? 'text-rose-600' : 'text-emerald-600'}`}>{selectedResume.status}</p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => {
                    handleToggleFlag(selectedResume.id, selectedResume.title);
                    setSelectedResume(null);
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors ${
                    selectedResume.status === "flagged"
                      ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                      : "bg-rose-600 hover:bg-rose-700 text-white"
                  }`}
                >
                  {selectedResume.status === "flagged" ? "Approve Document" : "Flag for Review"}
                </button>

                <button
                  onClick={() => setSelectedResume(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
