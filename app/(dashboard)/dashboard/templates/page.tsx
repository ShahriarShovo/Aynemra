
"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { fetchClient } from "@/lib/apiClient";

import PreviewModalT1 from "@/app/builder/template-1/components/PreviewModalT1";
import {
  defaultT1Data,
  defaultT1DesignSettings,
} from "@/app/builder/template-1/defaults";

import PreviewModalT2 from "@/app/builder/template-2/components/PreviewModalT2";
import {
  defaultT2Data,
  defaultT2DesignSettings,
} from "@/app/builder/template-2/defaults";

import PreviewModalT3 from "@/app/builder/template-3/components/modals/PreviewModalT3";
import ResumeCanvasT3 from "@/app/builder/template-3/components/ResumeCanvas";
import {
  defaultResumeData as defaultT3Data,
  defaultDesignSettings as defaultT3DesignSettings,
  defaultSections as defaultT3Sections,
} from "@/app/builder/template-3/defaults";

const VISUAL_TEMPLATES = [
  {
    visualId: 1,
    builderSlug: "template-1",
    defaultName: "The Professional",
    image: "/landing_page/templates/template-1.png",
    type: "Single-Column Executive",
  },
  {
    visualId: 2,
    builderSlug: "template-2",
    defaultName: "Modern Tech",
    image: "/landing_page/templates/template-2.png",
    type: "Two-Column Minimal",
  },
  {
    visualId: 3,
    builderSlug: "template-3",
    defaultName: "Executive Suite",
    image: "/landing_page/templates/template-3.png",
    type: "Multi-Section Leadership",
  },
];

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

  const [previewTemplate, setPreviewTemplate] = useState<{
    visualId: number;
    name: string;
    image: string;
  } | null>(null);

  const [templates, setTemplates] = useState<ApiTemplate[]>([]);
  const [templateNames, setTemplateNames] = useState<ApiTemplateName[]>([]);
  const [userName, setUserName] = useState<string>("User");
  const [isLoading, setIsLoading] = useState(true);

  // Fetch real profile name from API / cache
  useEffect(() => {
    const handleAuthChange = () => {
      const cached = localStorage.getItem("user_full_name");

      if (cached?.trim()) {
        setUserName(cached.trim());
      }
    };

    window.addEventListener("auth-change", handleAuthChange);

    const loadProfile = async () => {
      try {
        const profile = await fetchClient<{ full_name?: string }>(
          "accounts/profile/"
        );

        if (profile?.full_name?.trim()) {
          const name = profile.full_name.trim();
          setUserName(name);
          localStorage.setItem("user_full_name", name);
        } else {
          handleAuthChange();
        }
      } catch {
        handleAuthChange();
      }
    };

    loadProfile();

    return () => {
      window.removeEventListener("auth-change", handleAuthChange);
    };
  }, []);

  // Fetch templates and pricing
  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        let detailsData: ApiTemplate[] = [];

        try {
          detailsData = await fetchClient<ApiTemplate[]>(
            "product/home/cv-templates/",
            {},
            false,
            false
          );
        } catch {
          // Retry without authentication header
          detailsData = await fetchClient<ApiTemplate[]>(
            "product/home/cv-templates/",
            { headers: { Authorization: "none" } },
            false,
            false
          ).catch(() => [] as ApiTemplate[]);
        }

        // Fallback endpoint
        if (!Array.isArray(detailsData) || detailsData.length === 0) {
          try {
            detailsData = await fetchClient<ApiTemplate[]>(
              "product/cv-template-details/",
              {},
              false,
              false
            );
          } catch {
            detailsData = [];
          }
        }

        // Fetch template names only for admin users
        let namesData: ApiTemplateName[] = [];

        const isAdminRole =
          typeof window !== "undefined" &&
          (localStorage.getItem("user_role") === "admin" ||
            localStorage.getItem("isAdmin") === "true");

        if (isAdminRole) {
          try {
            namesData = await fetchClient<ApiTemplateName[]>(
              "product/template-names/",
              {},
              false,
              false
            );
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

  // Merge visual templates with API pricing and names
  const sortedDetails = [...templates].sort((a, b) => a.id - b.id);

  const mergedTemplates = VISUAL_TEMPLATES.map((visual, idx) => {
    const apiData = sortedDetails[idx];

    const foundNameObj = apiData
      ? templateNames.find(
        (n) =>
          n.id === apiData.template &&
          n.name.trim().toLowerCase() !== "unassigned"
      )
      : undefined;

    const dynamicName =
      foundNameObj?.name && foundNameObj.name.trim().toLowerCase() !== "unassigned"
        ? foundNameObj.name.trim()
        : apiData?.template_name &&
          apiData.template_name.trim().toLowerCase() !== "unassigned"
          ? apiData.template_name.trim()
          : visual.defaultName;

    const isFree = apiData ? Boolean(apiData.is_free) : idx === 0;

    const price = apiData
      ? apiData.price
      : idx === 0
        ? "0.00"
        : idx === 1
          ? "19.99"
          : "14.99";

    const hasDiscount = apiData ? Boolean(apiData.has_discount) : idx === 1;

    const discountPrice = apiData
      ? apiData.discount_price
      : idx === 1
        ? "9.99"
        : "0.00";

    const finalPrice = apiData
      ? apiData.final_price || apiData.price
      : isFree
        ? "0.00"
        : hasDiscount
          ? discountPrice
          : price;

    return {
      visualId: visual.visualId,
      builderSlug: visual.builderSlug,
      name: dynamicName,
      type: visual.type,
      image: visual.image,
      is_free: isFree,
      has_discount: hasDiscount,
      price,
      discount_price: discountPrice,
      final_price: finalPrice,
    };
  });

  const orderedTemplates = [...mergedTemplates].reverse();

  const filteredTemplates = orderedTemplates.filter((template) => {
    if (filterType === "Free") return template.is_free;
    if (filterType === "Pro") return !template.is_free;
    return true;
  });

  // Empty state text based on selected category
  const emptyStateDescription =
    filterType === "Free"
      ? "There are currently no free resume templates available. Please check back later for new additions."
      : filterType === "Pro"
        ? "There are currently no pro resume templates available. Please check back later for new additions."
        : "There are currently no resume templates available. Please check back later for new additions.";

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-brand-charcoal tracking-tight mb-2 font-heading">
            Welcome, {userName}!
          </h1>

          <p className="text-gray-500 text-sm max-w-2xl">
            Choose from our selection of ATS-optimized, professionally designed
            templates. Switch templates anytime without losing your content.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-100 rounded-xl">
          {(["All", "Free", "Pro"] as const).map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setFilterType(filter)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${filterType === filter
                  ? "bg-white text-brand-charcoal shadow-xs"
                  : "text-gray-500 hover:text-gray-800"
                }`}
            >
              {filter === "All"
                ? "All Templates"
                : filter === "Free"
                  ? "Free Tier"
                  : "Pro Tier"}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Section */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-blue" />
        </div>
      ) : filteredTemplates.length === 0 ? (
        /* Empty State */
        <div className="min-h-[360px] flex flex-col items-center justify-center text-center px-6 py-16 bg-white rounded-2xl border border-gray-200 shadow-xs">
          <div className="relative mb-6">
            <div className="w-20 h-20 rounded-2xl bg-blue-50 flex items-center justify-center">
              <svg
                width="38"
                height="38"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#0E47CB"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
                <path d="M8 13h8" />
                <path d="M8 17h5" />
              </svg>
            </div>

            <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-white border border-gray-100 shadow-sm flex items-center justify-center">
              <span className="w-2 h-2 rounded-full bg-[#0E47CB]" />
            </span>
          </div>

          <h3 className="text-xl font-extrabold text-brand-charcoal tracking-tight mb-2">
            No Templates Available
          </h3>

          <p className="text-sm text-gray-500 max-w-sm leading-relaxed mb-6">
            {emptyStateDescription}
          </p>

          {filterType !== "All" && (
            <button
              type="button"
              onClick={() => setFilterType("All")}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0E47CB] hover:bg-[#0A3499] text-white text-sm font-bold shadow-sm hover:shadow-md transition-all duration-200 active:scale-[0.98]"
            >
              View All Templates

              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          )}
        </div>
      ) : (
        /* Template Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTemplates.map((template) => (
            <div
              key={template.visualId}
              className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col group"
            >
              {/* Image Preview Container */}
              <div className="relative aspect-[1/1.2] bg-gray-100 overflow-hidden border-b border-gray-100">
                <Image
                  src={template.image}
                  alt={template.name}
                  fill
                  className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  unoptimized
                />

                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase shadow-xs ${template.is_free
                        ? "bg-emerald-600 text-white"
                        : "bg-brand-blue text-white"
                      }`}
                  >
                    {template.is_free ? "Free" : "Pro"}
                  </span>

                  {template.has_discount && !template.is_free && (
                    <span className="bg-rose-500 text-white px-2 py-0.5 rounded-full text-[10px] font-bold uppercase shadow-xs">
                      Sale
                    </span>
                  )}
                </div>

                {/* Hover Overlay */}
                <div
                  className="
                    absolute inset-0 z-20
                    flex flex-col items-center justify-end
                    gap-2.5 p-5 pb-6
                    bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent
                    opacity-0
                    transition-opacity duration-300 ease-out
                    group-hover:opacity-100
                    group-focus-within:opacity-100
                    max-md:opacity-100
                  "
                >
                  <Link
                    href={`/builder/${template.builderSlug}`}
                    className="
                      w-full max-w-[220px]
                      flex items-center justify-center gap-2
                      rounded-xl
                      bg-brand-blue hover:bg-brand-blue-hover
                      text-white text-sm font-bold
                      py-3 px-4
                      shadow-lg shadow-blue-950/20
                      transition-all duration-200
                      hover:-translate-y-0.5 hover:shadow-xl
                      active:scale-[0.98]
                    "
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                    </svg>
                    Use This Template
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      setPreviewTemplate({
                        visualId: template.visualId,
                        name: template.name,
                        image: template.image,
                      })
                    }
                    className="
                      w-full max-w-[220px]
                      flex items-center justify-center gap-2
                      rounded-xl
                      border border-white/70
                      bg-white/95 hover:bg-white
                      text-slate-800 text-sm font-bold
                      py-3 px-4
                      shadow-lg
                      transition-all duration-200
                      hover:-translate-y-0.5
                      active:scale-[0.98]
                    "
                  >
                    <svg
                      width="17"
                      height="17"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    Live Preview
                  </button>
                </div>
              </div>

              {/* Info Area */}
              <div className="p-5 border-t border-gray-100 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-1 gap-2">
                    <h3 className="font-extrabold text-gray-900 text-base leading-snug">
                      {template.name}
                    </h3>

                    {/* Pricing Display */}
                    <div className="shrink-0 text-right flex flex-col items-end justify-end">
                      {template.has_discount && !template.is_free && (
                        <span className="block text-gray-400 text-[11px] font-bold line-through mb-0.5">
                          BDT {parseFloat(template.price).toFixed(2)}
                        </span>
                      )}

                      <span
                        className={`block text-[19px] font-black leading-none ${template.is_free
                            ? "text-brand-blue"
                            : "text-brand-blue"
                          }`}
                      >
                        {template.is_free
                          ? "FREE"
                          : `BDT ${parseFloat(
                            template.final_price || template.price
                          ).toFixed(2)}`}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-gray-400">
                    {template.type}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modals */}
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
          data={defaultT2Data}
          designSettings={defaultT2DesignSettings}
        />
      )}

      {previewTemplate?.visualId === 3 && (
        <>
          <PreviewModalT3
            isOpen={true}
            onClose={() => setPreviewTemplate(null)}
            data={defaultT3Data}
            designSettings={defaultT3DesignSettings}
            sectionOrder={defaultT3Sections.map((section) => section.id)}
            isAtsMode={true}
          />

          <div
            id="t3-shared-canvas"
            aria-hidden
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              width: 794,
              opacity: 0,
              pointerEvents: "none",
              zIndex: -1,
            }}
          >
            <ResumeCanvasT3
              data={defaultT3Data}
              sectionOrder={defaultT3Sections.map((section) => section.id)}
              activeSection={null}
              onSectionClick={() => { }}
              onChange={() => { }}
              onSectionsChange={() => { }}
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
