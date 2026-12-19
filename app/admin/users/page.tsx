"use client";
import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  Users,
  Search,
  Download,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import {
  ApiAdminUser,
  PaginatedAdminUsers,
  fetchAdminUsers,
} from "@/lib/adminApi";
import { useAdminToast } from "@/components/admin/AdminToastContext";

export default function AdminUsersPage() {
  const { toast } = useAdminToast();
  const [usersData, setUsersData] = useState<PaginatedAdminUsers>({
    count: 0,
    next: null,
    previous: null,
    results: [],
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "staff" | "user">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");

  const loadUsers = useCallback(async (targetPage = page, targetSize = pageSize) => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetchAdminUsers(targetPage, targetSize);
      setUsersData({
        count: res?.count ?? 0,
        next: res?.next ?? null,
        previous: res?.previous ?? null,
        results: Array.isArray(res?.results) ? res.results : [],
      });
      setPage(targetPage);
      setPageSize(targetSize);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to fetch registered users.";

      setErrorMsg(msg);
      toast(msg, "error");
    } finally {
      setIsLoading(false);
    }
  }, [page, pageSize, toast]);

  useEffect(() => {
    let cancelled = false;

    const fetchInitialUsers = async () => {
      try {
        const res = await fetchAdminUsers(1, 10);

        if (cancelled) return;

        setUsersData({
          count: res?.count ?? 0,
          next: res?.next ?? null,
          previous: res?.previous ?? null,
          results: Array.isArray(res?.results) ? res.results : [],
        });
      } catch (err: unknown) {
        if (cancelled) return;

        const msg =
          err instanceof Error
            ? err.message
            : "Failed to fetch registered users.";

        setErrorMsg(msg);
        toast(msg, "error");
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    void fetchInitialUsers();

    return () => {
      cancelled = true;
    };
  }, [toast]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return usersData.results.filter((u) => {
      const matchesSearch =
        !q ||
        (u.full_name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q) ||
        String(u.id).includes(q);
      const matchesRole =
        roleFilter === "all" ||
        (roleFilter === "staff" && u.is_staff) ||
        (roleFilter === "user" && !u.is_staff);
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && u.is_active) ||
        (statusFilter === "inactive" && !u.is_active);
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [usersData.results, searchQuery, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil((usersData.count || 0) / pageSize));

  const handleExportCSV = () => {
    const headers = "ID,FullName,Email,IsStaff,IsActive\n";
    const rows = filteredUsers
      .map(
        (u) =>
          `"${u.id}","${(u.full_name || "").replace(/"/g, '""')}","${u.email}","${u.is_staff}","${u.is_active}"`
      )
      .join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aynemra-users-page-${page}-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast(`Exported ${filteredUsers.length} users to CSV`, "success");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 font-heading flex items-center gap-2.5">
            <Users className="w-6 h-6 text-brand-purple" />
            <span>Registered Users</span>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-purple-50 text-brand-purple border border-purple-200">
              {usersData.count}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Live paginated directory of all registered Aynemra accounts.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => loadUsers(page, pageSize)}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-brand-purple" : ""}`} />
            Refresh
          </button>
          <button
            onClick={handleExportCSV}
            disabled={filteredUsers.length === 0}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm transition-colors disabled:opacity-50"
          >
            <Download className="w-4 h-4 text-slate-500" /> Export CSV
          </button>
        </div>
      </div>

      {/* Filter & Page Size Controls */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by full name, email, or user ID..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple/20 focus:border-brand-purple"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as "all" | "staff" | "user")}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none"
          >
            <option value="all">All Roles</option>
            <option value="staff">Staff / Admin</option>
            <option value="user">Users</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "inactive")}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={pageSize}
            onChange={(e) => loadUsers(1, Number(e.target.value))}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 focus:outline-none"
          >
            {[5, 10, 20, 50].map((size) => (
              <option key={size} value={size}>
                {size} per page
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Users Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {errorMsg ? (
          <div className="p-8 text-center space-y-3">
            <p className="text-xs text-rose-600 font-medium">{errorMsg}</p>
            <button
              onClick={() => loadUsers(page, pageSize)}
              className="px-4 py-2 bg-brand-purple text-white rounded-xl text-xs font-bold"
            >
              Retry
            </button>
          </div>
        ) : isLoading ? (
          <div className="p-12 text-center text-xs text-slate-500">
            Loading registered users...
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-500">
            No matching users on this page.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="p-4">ID</th>
                  <th className="p-4">User</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredUsers.map((u: ApiAdminUser) => {
                  const displayName = u.full_name?.trim() || "Unnamed User";
                  const initial = displayName.charAt(0).toUpperCase();
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 font-mono font-semibold text-slate-500">#{u.id}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-purple-50 text-brand-purple border border-purple-200 flex items-center justify-center font-bold text-xs shrink-0">
                            {initial}
                          </div>
                          <p className="font-bold text-slate-900">{displayName}</p>
                        </div>
                      </td>
                      <td className="p-4 font-mono text-slate-600">{u.email}</td>
                      <td className="p-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${u.is_staff
                              ? "bg-purple-100 text-brand-purple border border-purple-200"
                              : "bg-slate-100 text-slate-600 border border-slate-200"
                            }`}
                        >
                          {u.is_staff && <ShieldCheck className="w-3 h-3" />}
                          {u.is_staff ? "Staff / Admin" : "User"}
                        </span>
                      </td>
                      <td className="p-4">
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

        {/* Pagination Controls */}
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Page <strong className="text-slate-800">{page}</strong> of{" "}
            <strong className="text-slate-800">{totalPages}</strong> •{" "}
            {usersData.count} total user{usersData.count === 1 ? "" : "s"}
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => loadUsers(Math.max(1, page - 1), pageSize)}
              disabled={!usersData.previous || isLoading}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-semibold inline-flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="w-3.5 h-3.5" /> Previous
            </button>
            <button
              onClick={() => loadUsers(page + 1, pageSize)}
              disabled={!usersData.next || isLoading}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-semibold inline-flex items-center gap-1 disabled:opacity-40 disabled:pointer-events-none transition-colors"
            >
              Next <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
