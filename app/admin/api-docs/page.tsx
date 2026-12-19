"use client";
import React, { useState } from "react";
import {
  Terminal,
  Download,
  Copy,
  Check,
  Play,
  Database,
  Server,
} from "lucide-react";
import { adminStore } from "@/lib/admin-store";
import { useAdminToast } from "@/components/admin/AdminToastContext";

type JsonValue = unknown;

interface EndpointDef {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  description: string;
  category: "Users" | "Templates" | "Resumes" | "Billing" | "Support" | "Settings";
  requestExample?: JsonValue;
  responseExample: () => JsonValue;
}

export default function AdminApiDocsPage() {
  const { toast } = useAdminToast();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [selectedEndpointIndex, setSelectedEndpointIndex] = useState<number>(0);
  const [testResponse, setTestResponse] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  const endpoints: EndpointDef[] = [
    {
      method: "GET",
      path: "/api/v1/admin/analytics/overview",
      category: "Settings",
      description: "Returns high-level platform statistics, MRR, user breakdown, and recent activity.",
      responseExample: () => ({
        totalUsers: adminStore.getUsers().length,
        activePaidUsers: adminStore.getUsers().filter((u) => u.plan !== "free").length,
        totalTemplates: adminStore.getTemplates().length,
        totalResumesBuilt: adminStore.getResumes().length + 3420,
        mrr: 5850.0,
        avgAtsCompliance: 97.8
      })
    },
    {
      method: "GET",
      path: "/api/v1/admin/users",
      category: "Users",
      description: "List platform users with pagination, search query, role filter, and status filter.",
      responseExample: () => ({
        total: adminStore.getUsers().length,
        page: 1,
        pageSize: 10,
        data: adminStore.getUsers().slice(0, 3)
      })
    },
    {
      method: "POST",
      path: "/api/v1/admin/users",
      category: "Users",
      description: "Create a new platform user account with specific role, tier, and credentials.",
      requestExample: {
        name: "Jane Doe",
        email: "jane.doe@example.com",
        role: "user",
        plan: "pro_monthly",
        status: "active",
        country: "United Kingdom"
      },
      responseExample: () => ({
        status: "success",
        user: {
          id: "usr_mock_sample",
          name: "Jane Doe",
          email: "jane.doe@example.com",
          role: "user",
          plan: "pro_monthly",
          status: "active"
        }
      })
    },
    {
      method: "PATCH",
      path: "/api/v1/admin/users/:id",
      category: "Users",
      description: "Update user profile, change subscription plan, or toggle suspend/active status.",
      requestExample: {
        role: "editor",
        status: "suspended",
        plan: "enterprise"
      },
      responseExample: () => ({
        status: "success",
        message: "User usr_001 updated successfully"
      })
    },
    {
      method: "DELETE",
      path: "/api/v1/admin/users/:id",
      category: "Users",
      description: "Permanently delete user and their associated resume documents.",
      responseExample: () => ({
        status: "success",
        message: "User permanently deleted"
      })
    },
    {
      method: "GET",
      path: "/api/v1/admin/templates",
      category: "Templates",
      description: "List all CV templates, category tags, ATS scores, and usage counters.",
      responseExample: () => ({
        total: adminStore.getTemplates().length,
        templates: adminStore.getTemplates()
      })
    },
    {
      method: "POST",
      path: "/api/v1/admin/templates",
      category: "Templates",
      description: "Publish a newly designed template into the gallery.",
      requestExample: {
        name: "Minimalist Mono",
        slug: "template-4",
        category: "Minimal",
        isPremium: false,
        atsScore: 100,
        tags: ["Monochrome", "Simple"],
        description: "ATS optimized distraction-free format"
      },
      responseExample: () => ({
        status: "created",
        templateId: "tpl_sample_created"
      })
    },
    {
      method: "GET",
      path: "/api/v1/admin/resumes",
      category: "Resumes",
      description: "List all generated resume documents with ATS rating and moderation status.",
      responseExample: () => ({
        total: adminStore.getResumes().length,
        resumes: adminStore.getResumes()
      })
    },
    {
      method: "PATCH",
      path: "/api/v1/admin/resumes/:id/moderate",
      category: "Resumes",
      description: "Flag or unflag resume document for terms of service or copyright violation.",
      requestExample: {
        status: "flagged",
        reason: "Suspected promotional spam"
      },
      responseExample: () => ({
        status: "success",
        updatedStatus: "flagged"
      })
    },
    {
      method: "GET",
      path: "/api/v1/admin/billing/plans",
      category: "Billing",
      description: "List pricing plans, monthly/annual fee amounts, resume limits and AI credit quotas.",
      responseExample: () => ({
        plans: adminStore.getPlans()
      })
    },
    {
      method: "POST",
      path: "/api/v1/admin/billing/refund",
      category: "Billing",
      description: "Issue a full or partial refund for a processed invoice.",
      requestExample: {
        transactionId: "txn_101",
        reason: "Customer request within 14-day policy"
      },
      responseExample: () => ({
        status: "succeeded",
        refundId: "ref_mock_982",
        refundAmount: 99.00
      })
    },
    {
      method: "GET",
      path: "/api/v1/admin/support/tickets",
      category: "Support",
      description: "List customer inquiries, bug reports, and ticket message threads.",
      responseExample: () => ({
        tickets: adminStore.getTickets()
      })
    },
    {
      method: "POST",
      path: "/api/v1/admin/support/tickets/:id/reply",
      category: "Support",
      description: "Send agent response to customer support ticket.",
      requestExample: {
        text: "Thank you for letting us know! We have addressed the PDF margins."
      },
      responseExample: () => ({
        status: "sent",
        messageId: "msg_mock_reply"
      })
    },
    {
      method: "GET",
      path: "/api/v1/admin/settings",
      category: "Settings",
      description: "Fetch platform configuration settings, ATS version, and feature toggles.",
      responseExample: () => ({
        settings: adminStore.getSettings()
      })
    }
  ];

  const categories = ["All", "Users", "Templates", "Resumes", "Billing", "Support", "Settings"];

  const filteredEndpoints = endpoints.filter(
    (e) => activeCategory === "All" || e.category === activeCategory
  );

  const selectedEndpoint = filteredEndpoints[selectedEndpointIndex] || filteredEndpoints[0];

  const handleTestEndpoint = () => {
    setIsTesting(true);
    setTestResponse(null);
    setTimeout(() => {
      const resp = selectedEndpoint.responseExample();
      setTestResponse(JSON.stringify(resp, null, 2));
      setIsTesting(false);
      toast(`Simulated 200 OK from ${selectedEndpoint.path}`, "success");
    }, 250);
  };

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast("Copied to clipboard", "info");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleExportOpenApiSpec = () => {
    const openApiSpec = {
      openapi: "3.0.3",
      info: {
        title: "Aynemra CV Platform - Admin API",
        version: "1.0.0",
        description: "Official REST API contract designed from the frontend specifications."
      },
      servers: [
        { url: "https://api.aynemra.com/v1", description: "Production Server" },
        { url: "http://localhost:8000/api/v1", description: "Local Development Server" }
      ],
      paths: endpoints.reduce<Record<string, unknown>>((acc, ep) => {
        const method = ep.method.toLowerCase();

        const existingPath = acc[ep.path];

        const pathOperations =
          existingPath && typeof existingPath === "object" && !Array.isArray(existingPath)
            ? existingPath
            : {};

        acc[ep.path] = {
          ...pathOperations,
          [method]: {
            summary: ep.description,
            tags: [ep.category],
            responses: {
              "200": {
                description: "Successful response",
                content: {
                  "application/json": {
                    example: ep.responseExample(),
                  },
                },
              },
            },
          },
        };

        return acc;
      }, {}),
    };

    const jsonStr = JSON.stringify(openApiSpec, null, 2);
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `aynemra-openapi-spec.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast("OpenAPI 3.0 specification exported successfully!", "success");
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border border-indigo-900/60 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs font-bold rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5" /> Backend Team Center
              </span>
              <span className="text-xs text-slate-400 font-mono">REST API Blueprint</span>
            </div>
            <h2 className="text-2xl font-extrabold font-heading text-white">
              Backend API Contracts & Specification
            </h2>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              This interactive center documents every REST endpoint required by the frontend admin suite. Backend engineers can test real-time mock responses and export complete OpenAPI 3.0 specs to kickstart backend development.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              onClick={handleExportOpenApiSpec}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-indigo-600/30 transition-all"
            >
              <Download className="w-4 h-4" /> Download OpenAPI 3.0
            </button>
            <button
              onClick={() => {
                const jsonStr = adminStore.exportAllDataJSON();
                const blob = new Blob([jsonStr], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `aynemra-mock-database.json`;
                a.click();
                URL.revokeObjectURL(url);
                toast("Mock Database JSON exported!", "success");
              }}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white border border-white/20 text-xs sm:text-sm font-semibold transition-all"
            >
              <Database className="w-4 h-4" /> Export Seed Database
            </button>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => {
              setActiveCategory(cat);
              setSelectedEndpointIndex(0);
              setTestResponse(null);
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${activeCategory === cat
              ? "bg-indigo-600 text-white shadow-sm"
              : "bg-white hover:bg-slate-100 text-slate-700 border border-slate-200"
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 2-Column Inspector: Endpoint List + Detail Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[580px]">
        {/* Left Col: Endpoint Index */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="p-3.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700">
              API Endpoints ({filteredEndpoints.length})
            </span>
            <span className="text-[11px] text-slate-400 font-mono">v1 REST API</span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 max-h-[550px]">
            {filteredEndpoints.map((ep, idx) => {
              const isSelected = selectedEndpoint.path === ep.path && selectedEndpoint.method === ep.method;
              const isGet = ep.method === "GET";
              const isPost = ep.method === "POST";
              const isPatch = ep.method === "PATCH" || ep.method === "PUT";
              const isDelete = ep.method === "DELETE";

              return (
                <div
                  key={`${ep.method}-${ep.path}`}
                  onClick={() => {
                    setSelectedEndpointIndex(idx);
                    setTestResponse(null);
                  }}
                  className={`p-3.5 cursor-pointer transition-all ${isSelected ? "bg-indigo-50/70 border-l-4 border-indigo-600" : "hover:bg-slate-50"
                    }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-[10px] font-black font-mono px-2 py-0.5 rounded ${isGet
                        ? "bg-emerald-100 text-emerald-800"
                        : isPost
                          ? "bg-blue-100 text-blue-800"
                          : isPatch
                            ? "bg-amber-100 text-amber-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                    >
                      {ep.method}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-800 truncate">
                      {ep.path}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-1">
                    {ep.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Col: Interactive Detail Inspector */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-mono font-black px-2 py-0.5 rounded ${selectedEndpoint.method === "GET"
                      ? "bg-emerald-100 text-emerald-800"
                      : selectedEndpoint.method === "POST"
                        ? "bg-blue-100 text-blue-800"
                        : selectedEndpoint.method === "DELETE"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                  >
                    {selectedEndpoint.method}
                  </span>
                  <span className="font-mono text-sm sm:text-base font-bold text-slate-900">
                    {selectedEndpoint.path}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {selectedEndpoint.description}
                </p>
              </div>

              <button
                onClick={handleTestEndpoint}
                disabled={isTesting}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold shadow-md transition-all self-start sm:self-auto shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                {isTesting ? "Executing..." : "Test Mock Endpoint"}
              </button>
            </div>

            {/* Request Body Example (if applicable) */}
            {selectedEndpoint.requestExample !== undefined && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    JSON Request Payload (Body)
                  </span>
                  <button
                    onClick={() =>
                      handleCopy(
                        JSON.stringify(selectedEndpoint.requestExample, null, 2),
                        "req"
                      )
                    }
                    className="text-[11px] text-slate-400 hover:text-slate-700 flex items-center gap-1"
                  >
                    {copiedKey === "req" ? (
                      <Check className="w-3 h-3 text-emerald-600" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                    Copy
                  </button>
                </div>

                <pre className="p-3.5 rounded-xl bg-slate-900 text-slate-200 text-xs font-mono overflow-x-auto">
                  {JSON.stringify(selectedEndpoint.requestExample, null, 2)}
                </pre>
              </div>
            )}

            {/* Live Response Output */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {testResponse ? "Live Mock Response (200 OK)" : "Expected Response Schema"}
                </span>
                <button
                  onClick={() =>
                    handleCopy(
                      testResponse || JSON.stringify(selectedEndpoint.responseExample(), null, 2),
                      "resp"
                    )
                  }
                  className="text-[11px] text-slate-400 hover:text-slate-700 flex items-center gap-1"
                >
                  {copiedKey === "resp" ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  Copy
                </button>
              </div>
              <pre className="p-3.5 rounded-xl bg-slate-900 text-emerald-300 text-xs font-mono overflow-x-auto max-h-72">
                {testResponse || JSON.stringify(selectedEndpoint.responseExample(), null, 2)}
              </pre>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span className="flex items-center gap-1.5">
              <Server className="w-4 h-4 text-brand-purple" />
              Content-Type: <code>application/json</code> • Auth: Bearer Token
            </span>
            <span className="font-mono text-emerald-700 font-bold">Status: Ready</span>
          </div>
        </div>
      </div>
    </div>
  );
}
