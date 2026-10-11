"use client";
import React, { useState, useEffect } from "react";
import {
  LifeBuoy,
  MessageSquare,
  Send,
  CheckCircle2,
  Clock,
  AlertCircle,
  User,
  Shield,
  Search,
  CheckCheck,
  ChevronRight,
  Filter,
  Tag
} from "lucide-react";
import { adminStore, SupportTicket } from "@/lib/admin-store";
import { useAdminToast } from "@/components/admin/AdminToastContext";

export default function AdminSupportPage() {
  const { toast } = useAdminToast();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [selectedTicketId, setSelectedTicketId] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [replyText, setReplyText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const loadTickets = () => {
    const list = adminStore.getTickets();
    setTickets(list);
    if (!selectedTicketId && list.length > 0) {
      setSelectedTicketId(list[0].id);
    }
  };

  useEffect(() => {
    loadTickets();
    window.addEventListener("admin_store_updated", loadTickets);
    return () => window.removeEventListener("admin_store_updated", loadTickets);
  }, []);

  const filteredTickets = tickets.filter((t) => {
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesSearch =
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const selectedTicket = tickets.find((t) => t.id === selectedTicketId) || filteredTickets[0];

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !selectedTicket) return;

    adminStore.addTicketReply(selectedTicket.id, replyText);
    toast(`Reply sent to ${selectedTicket.customerName}`, "success");
    setReplyText("");
  };

  const handleUpdateStatus = (status: SupportTicket["status"]) => {
    if (!selectedTicket) return;
    adminStore.updateTicketStatus(selectedTicket.id, status);
    toast(`Ticket #${selectedTicket.ticketNumber} marked as ${status}`, "info");
  };

  const openCount = tickets.filter((t) => t.status === "open").length;
  const inProgressCount = tickets.filter((t) => t.status === "in_progress").length;
  const resolvedCount = tickets.filter((t) => t.status === "resolved").length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 font-heading">
            Support Helpdesk & Feedback Desk
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Directly communicate with users, address bug reports, and track feature requests.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            {openCount} Open Tickets
          </span>
          <span className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center gap-1.5">
            <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
            {resolvedCount} Resolved
          </span>
        </div>
      </div>

      {/* Main 2-Column Interface */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        {/* Left Column: Ticket List */}
        <div className="lg:col-span-5 border-r border-slate-200 flex flex-col">
          {/* Search & Filter Header */}
          <div className="p-4 border-b border-slate-100 space-y-3 bg-slate-50/50">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search ticket # or customer..."
                className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-brand-purple/20 focus:border-brand-purple"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {["all", "open", "in_progress", "resolved"].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold capitalize transition-colors ${
                    statusFilter === st
                      ? "bg-slate-900 text-white"
                      : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  {st.replace("_", " ")}
                </button>
              ))}
            </div>
          </div>

          {/* Ticket Items */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[560px]">
            {filteredTickets.map((t) => {
              const isSelected = selectedTicket?.id === t.id;

              return (
                <div
                  key={t.id}
                  onClick={() => setSelectedTicketId(t.id)}
                  className={`p-4 cursor-pointer transition-all ${
                    isSelected
                      ? "bg-purple-50/60 border-l-4 border-brand-purple"
                      : "hover:bg-slate-50/80"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="font-mono text-[11px] font-bold text-slate-400">
                      {t.ticketNumber}
                    </span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        t.priority === "urgent"
                          ? "bg-rose-100 text-rose-700"
                          : t.priority === "high"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {t.priority}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-900 line-clamp-1">
                    {t.subject}
                  </h4>

                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">
                    {t.messages[t.messages.length - 1]?.text}
                  </p>

                  <div className="mt-3 flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-slate-700">{t.customerName}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        t.status === "open"
                          ? "bg-amber-100 text-amber-800"
                          : t.status === "in_progress"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-emerald-100 text-emerald-800"
                      }`}
                    >
                      {t.status.replace("_", " ")}
                    </span>
                  </div>
                </div>
              );
            })}

            {filteredTickets.length === 0 && (
              <div className="p-8 text-center text-xs text-slate-400">
                No tickets found for this filter.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Active Conversation */}
        <div className="lg:col-span-7 flex flex-col justify-between bg-slate-50/30">
          {selectedTicket ? (
            <>
              {/* Ticket Top bar */}
              <div className="p-5 border-b border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-brand-purple">
                      {selectedTicket.ticketNumber}
                    </span>
                    <span className="text-xs text-slate-400">•</span>
                    <span className="text-xs font-bold text-slate-600">
                      {selectedTicket.category}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 mt-1 font-heading">
                    {selectedTicket.subject}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Customer: <strong className="text-slate-800">{selectedTicket.customerName}</strong> ({selectedTicket.customerEmail})
                  </p>
                </div>

                {/* Status Switcher Buttons */}
                <div className="flex items-center gap-1.5 self-start sm:self-auto">
                  <button
                    onClick={() => handleUpdateStatus("open")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                      selectedTicket.status === "open"
                        ? "bg-amber-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    Open
                  </button>
                  <button
                    onClick={() => handleUpdateStatus("in_progress")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                      selectedTicket.status === "in_progress"
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    In Progress
                  </button>
                  <button
                    onClick={() => handleUpdateStatus("resolved")}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${
                      selectedTicket.status === "resolved"
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    Resolved
                  </button>
                </div>
              </div>

              {/* Message Thread */}
              <div className="flex-1 p-5 overflow-y-auto space-y-4 max-h-[380px]">
                {selectedTicket.messages.map((m) => {
                  const isAdmin = m.sender === "admin";

                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isAdmin ? "items-end" : "items-start"}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 px-1 text-[11px] font-semibold text-slate-400">
                        <span>{m.senderName}</span>
                        <span>•</span>
                        <span>{m.timestamp}</span>
                      </div>
                      <div
                        className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed shadow-sm ${
                          isAdmin
                            ? "bg-brand-purple text-white rounded-br-xs"
                            : "bg-white border border-slate-200 text-slate-800 rounded-bl-xs"
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Reply Box */}
              <form onSubmit={handleSendReply} className="p-4 bg-white border-t border-slate-200">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder={`Reply to ${selectedTicket.customerName}...`}
                    className="flex-1 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-brand-purple/20 focus:border-brand-purple"
                  />
                  <button
                    type="submit"
                    disabled={!replyText.trim()}
                    className="px-4 py-2.5 bg-brand-purple hover:bg-brand-purple-dark disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-md flex items-center gap-1.5 transition-all"
                  >
                    <Send className="w-3.5 h-3.5" /> Send
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-slate-400">
              <LifeBuoy className="w-10 h-10 text-slate-300 mb-2" />
              <p className="text-sm font-semibold">Select a ticket to view conversation</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
