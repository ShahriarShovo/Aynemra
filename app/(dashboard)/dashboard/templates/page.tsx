"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { fetchClient } from "@/lib/apiClient";

import PreviewModalT1 from "@/app/builder/template-1/components/PreviewModalT1";
import { defaultT1Data, defaultT1DesignSettings } from "@/app/builder/template-1/defaults";
import PreviewModalT2 from "@/app/builder/template-2/components/PreviewModalT2";
import { defaultT2Data, defaultT2DesignSettings } from "@/app/builder/template-2/defaults";
import PreviewModalT3 from "@/app/builder/template-3/components/modals/PreviewModalT3";
import ResumeCanvasT3 from "@/app/builder/template-3/components/ResumeCanvas";
import { defaultResumeData as defaultT3Data, defaultDesignSettings as defaultT3DesignSettings, defaultSections as defaultT3Sections } from "@/app/builder/template-3/defaults";

const VISUAL_TEMPLATES = [
  { visualId: 1, builderSlug: "template-1", defaultName: "The Professional", atsScore: 99, image: "/landing_page/templates/template-1.png", type: "Single-Column Executive" },
  { visualId: 2, builderSlug: "template-2", defaultName: "Modern Tech", atsScore: 96, image: "/landing_page/templates/template-2.png", type: "Two-Column Minimal" },
  { visualId: 3, builderSlug: "template-3", defaultName: "Executive Suite", atsScore: 98, image: "/landing_page/templates/template-3.png", type: "Multi-Section Leadership" },
];

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

interface ApiTemplate {
  id: number;
  template: number;
  template_name: string;
  is_free: boolean;
  has_discount: boolean;
  price: string;
  discount_price: string;
  final_price: string;
}

interface ApiTemplateName {
  id: number;
  name: string;
}

export default function TemplatesPage() {
  const [filterType, setFilterType] = useState<"All" | "Free" | "Pro">("All");
  const [previewTemplate, setPreviewTemplate] = useState<{ visualId: number; name: string; image: string } | null>(null);
  
  const [templates, setTemplates] = useState<ApiTemplate[]>([]);
  const [templateNames, setTemplateNames] = useState<ApiTemplateName[]>([]);
  const [userName, setUserName] = useState<string>("User");
  const [isLoading, setIsLoading] = useState(true);

  // Fetch real profile name from API / cache
  useEffect(() => {
    if (typeof window !== "undefined") {
      const cached = localStorage.getItem("user_full_name");
      if (cached && cached.trim()) setUserName(cached.trim());
    }

    const loadProfile = async () => {
      try {
        const profile = await fetchClient<{ full_name?: string }>("accounts/profile/");
        if (profile?.full_name && profile.full_name.trim()) {
          setUserName(profile.full_name.trim());
          if (typeof window !== "undefined") {
            localStorage.setItem("user_full_name", profile.full_name.trim());
          }
        }
      } catch {
        // Quiet fallback to cached name or "User"
      }
    };
    loadProfile();

    const handleAuthChange = () => {
      const updated = localStorage.getItem("user_full_name");
      if (updated && updated.trim()) setUserName(updated.trim());
    };
    window.addEventListener("auth-change", handleAuthChange);
    return () => window.removeEventListener("auth-change", handleAuthChange);
  }, []);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        // 1. Fetch live store template details:
        // Try public store endpoint first (works for all users including normal logged-in users)
        let detailsData: ApiTemplate[] = [];
        try {
          detailsData = await fetchClient<ApiTemplate[]>("product/home/cv-templates/", {}, false, false);
        } catch {
          // If request with user token returned 401/403, retry without auth header
          detailsData = await fetchClient<ApiTemplate[]>(
            "product/home/cv-templates/",
            { headers: { Authorization: "none" } },
            false,
            false
          ).catch(() => [] as ApiTemplate[]);
        }

        // If product/home/cv-templates/ was empty or failed, fall back to product/cv-template-details/ (e.g. for admin users)
        if (!Array.isArray(detailsData) || detailsData.length === 0) {
          try {
            detailsData = await fetchClient<ApiTemplate[]>("product/cv-template-details/", {}, false, false);
          } catch {
            detailsData = [];
          }
        }

        // 2. Fetch template names only for admin users; home/cv-templates already provides template_name
        let namesData: ApiTemplateName[] = [];
        const isAdminRole =
          typeof window !== "undefined" &&
          (localStorage.getItem("user_role") === "admin" || localStorage.getItem("isAdmin") === "true");
        if (isAdminRole) {
          try {
            namesData = await fetchClient<ApiTemplateName[]>("product/template-names/", {}, false, false);
          } catch {
            namesData = [];
          }
        }

        setTemplates(Array.isArray(detailsData) ? detailsData : []);
        setTemplateNames(Array.isArray(namesData) ? namesData : []);
      } catch (error) {
        console.error("Failed to load templates", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTemplates();
  }, []);

  // Merge the 3 core visual designs with real API pricing and names
  const sortedDetails = [...templates].sort((a, b) => a.id - b.id);
  const mergedTemplates = VISUAL_TEMPLATES.map((visual, idx) => {
    const apiData = sortedDetails[idx];
    const foundNameObj = apiData
      ? templateNames.find((n) => n.id === apiData.template && n.name.trim().toLowerCase() !== "unassigned")
      : undefined;
    const dynamicName = (foundNameObj?.name && foundNameObj.name.trim().toLowerCase() !== "unassigned")
      ? foundNameObj.name.trim()
      : (apiData?.template_name && apiData.template_name.trim().toLowerCase() !== "unassigned")
      ? apiData.template_name.trim()
      : visual.defaultName;

    const isFree = apiData ? Boolean(apiData.is_free) : idx === 0;
    const price = apiData ? apiData.price : (idx === 0 ? "0.00" : idx === 1 ? "19.99" : "14.99");
    const hasDiscount = apiData ? Boolean(apiData.has_discount) : (idx === 1);
    const discountPrice = apiData ? apiData.discount_price : (idx === 1 ? "9.99" : "0.00");
    const finalPrice = apiData ? (apiData.final_price || apiData.price) : (isFree ? "0.00" : hasDiscount ? discountPrice : price);

    return {
      visualId: visual.visualId,
      builderSlug: visual.builderSlug,
      name: dynamicName,
      type: visual.type,
      atsScore: visual.atsScore,
      image: visual.image,
      is_free: isFree,
      has_discount: hasDiscount,
      price,
      discount_price: discountPrice,
      final_price: finalPrice,
    };
  });

  const filteredTemplates = mergedTemplates.filter((t) => {
    if (filterType === "Free") return t.is_free;
    if (filterType === "Pro") return !t.is_free;
    return true;
  });

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-brand-charcoal tracking-tight mb-2 font-heading">
            Welcome, {userName}!
          </h1>
          <p className="text-gray-500 text-sm max-w-2xl">
            Choose from our selection of ATS-optimized, professionally designed templates. Switch templates anytime without losing your content.
          </p>
        </div>

        {/* Clean Filter Controls */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-xl">
          {(["All", "Free", "Pro"] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setFilterType(filter)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterType === filter
                  ? "bg-white text-brand-charcoal shadow-xs"
                  : "text-gray-500 hover:text-gray-800"
              }`}
            >
              {filter === "All" ? "All Templates" : filter === "Free" ? "Free Tier" : "Pro Tier"}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Section */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-purple"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTemplates.map((template) => (
            <div 
              key={template.visualId}
              className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col group"
            >
              {/* Image Preview Container - aspect-[1/1.2] matching My Resume */}
              <div className="relative aspect-[1/1.2] bg-gray-100 overflow-hidden border-b border-gray-100">
                <Image
                  src={template.image}
                  alt={template.name}
                  fill
                  className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  unoptimized
                />

                {/* Badges Overlay */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase shadow-xs ${
                    template.is_free 
                      ? "bg-emerald-600 text-white" 
                      : "bg-brand-purple text-white"
                  }`}>
                    {template.is_free ? "Free" : "Pro"}
                  </span>

                  {template.has_discount && !template.is_free && (
                    <span className="bg-rose-500 text-white px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shadow-xs">
                      Sale
                    </span>
                  )}
                </div>

                <div className="absolute top-3 right-3 z-10">
                  <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-white/95 text-slate-900 shadow-xs border border-slate-200">
                    {template.atsScore}% ATS
                  </span>
                </div>
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-brand-charcoal/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-6 backdrop-blur-xs gap-3">
                  <Link 
                    href={`/builder/${template.builderSlug}`}
                    className="w-full text-center bg-brand-purple hover:bg-brand-purple-dark text-white font-bold py-2.5 px-4 rounded-xl transition-transform transform hover:scale-105 shadow-md text-sm"
                  >
                    Use this template
                  </Link>
                  <button 
                    onClick={() => setPreviewTemplate({ visualId: template.visualId, name: template.name, image: template.image })}
                    className="w-full bg-white text-brand-charcoal hover:bg-gray-100 font-bold py-2.5 px-4 rounded-xl transition-colors shadow-md text-sm"
                  >
                    Live Preview
                  </button>
                </div>
              </div>

              {/* Info Area */}
              <div className="p-5 border-t border-gray-100 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-1 gap-2">
                    <h3 className="font-extrabold text-gray-900 text-base leading-snug">{template.name}</h3>
                    
                    {/* Pricing Display */}
                    <div className="text-right shrink-0">
                      {template.is_free ? (
                        <span className="text-emerald-700 font-black text-xs bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">FREE</span>
                      ) : (
                        <div className="flex items-center gap-1.5">
                          {template.has_discount && (
                            <span className="text-xs text-gray-400 line-through">${parseFloat(template.price).toFixed(2)}</span>
                          )}
                          <span className="text-brand-purple font-black text-sm">${parseFloat(template.final_price || template.price).toFixed(2)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <p className="text-xs font-semibold text-gray-400">{template.type}</p>
                </div>
                
                {/* Features snippet */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-gray-500 font-medium">
                  <span className="flex items-center gap-1.5 text-emerald-600 font-semibold">
                    <CheckIcon /> ATS Optimized
                  </span>
                  <span>Instant Export</span>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Preview Modals (Actual Builder Renderers mapped cleanly to visualId) */}
      {previewTemplate?.visualId === 1 && (
        <PreviewModalT1
          isOpen={true}
          onClose={() => setPreviewTemplate(null)}
          data={defaultT1Data}
          designSettings={defaultT1DesignSettings}
        />
      )}
      {previewTemplate?.visualId === 2 && (
        <PreviewModalT2
          isOpen={true}
          onClose={() => setPreviewTemplate(null)}
          data={defaultT2Data as any}
          designSettings={defaultT2DesignSettings as any}
        />
      )}
      {previewTemplate?.visualId === 3 && (
        <>
          <PreviewModalT3
            isOpen={true}
            onClose={() => setPreviewTemplate(null)}
            data={defaultT3Data}
            designSettings={defaultT3DesignSettings}
            sectionOrder={defaultT3Sections.map(s => s.id)}
            isAtsMode={true}
          />
          <div
            id="t3-shared-canvas"
            aria-hidden
            style={{ position: 'fixed', top: 0, left: 0, width: 794, opacity: 0, pointerEvents: 'none', zIndex: -1 }}
          >
            <ResumeCanvasT3
              data={defaultT3Data}
              sectionOrder={defaultT3Sections.map(s => s.id)}
              activeSection={null}
              onSectionClick={() => {}}
              onChange={() => {}}
              onSectionsChange={() => {}}
              isAtsMode={true}
              isPreviewMode={true}
              designSettings={defaultT3DesignSettings}
              hideBranding
            />
          </div>
        </>
      )}

    </div>
  );
}
