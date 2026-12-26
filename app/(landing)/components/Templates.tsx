"use client";
import React, { useState, useEffect } from "react";
import { CheckIcon } from "./templates/Icons";
import { originalTemplates } from "./templates/template-data";
import TemplateCard from "./templates/TemplateCard";
import { fetchClient } from "@/lib/apiClient";

import PreviewModalT1 from "@/app/builder/template-1/components/PreviewModalT1";
import { defaultT1Data, defaultT1DesignSettings } from "@/app/builder/template-1/defaults";

import PreviewModalT2 from "@/app/builder/template-2/components/PreviewModalT2";
import { defaultT2Data, defaultT2DesignSettings } from "@/app/builder/template-2/defaults";

import PreviewModalT3 from "@/app/builder/template-3/components/modals/PreviewModalT3";
import ResumeCanvasT3 from "@/app/builder/template-3/components/ResumeCanvas";
import { defaultResumeData as defaultT3Data, defaultDesignSettings as defaultT3DesignSettings, defaultSections as defaultT3Sections } from "@/app/builder/template-3/defaults";

interface ApiTemplateDetail {
  id: number;
  template: number | string;
  template_name?: string | null;
  is_free?: boolean;
  final_price?: number | string | null;
  price?: number | string | null;
  has_discount?: boolean;
}

interface ApiTemplateName {
  id: number | string;
  name: string;
}

export default function Templates() {
  const [previewId, setPreviewId] = useState<number | null>(null);
  const [liveTemplates, setLiveTemplates] = useState(() => [...originalTemplates].reverse());

  useEffect(() => {
    const fetchHomeTemplates = async () => {
      try {
        // First try the public home endpoint: GET product/home/cv-templates/ (No auth required)
        // Fall back to product/cv-template-details/ with autoRedirectOn401 = false so landing page NEVER redirects unauthenticated visitors to /login
        let detailsData: ApiTemplateDetail[] = [];

        try {
          detailsData = await fetchClient<ApiTemplateDetail[]>(
            "product/home/cv-templates/",
            {},
            false,
            false
          );
        } catch {
          detailsData = await fetchClient<ApiTemplateDetail[]>(
            "product/home/cv-templates/",
            { headers: { Authorization: "none" } },
            false,
            false
          ).catch(() => []);
        }

        if (!Array.isArray(detailsData) || detailsData.length === 0) {
          detailsData = await fetchClient<ApiTemplateDetail[]>(
            "product/cv-template-details/",
            {},
            false,
            false
          ).catch(() => []);
        }

        const isAdminRole =
          typeof window !== "undefined" &&
          (localStorage.getItem("user_role") === "admin" ||
            localStorage.getItem("isAdmin") === "true");

        const namesData: ApiTemplateName[] = isAdminRole
          ? await fetchClient<ApiTemplateName[]>(
            "product/template-names/",
            {},
            false,
            false
          ).catch(() => [])
          : [];

        if (Array.isArray(detailsData) && detailsData.length > 0) {
          const sortedDetails = [...detailsData].sort((a, b) => Number(a.id) - Number(b.id));
          const merged = originalTemplates.map((localTpl, idx) => {
            // Match api detail by stable sorted index (Card 1 -> detail 0, Card 2 -> detail 1, Card 3 -> detail 2)
            const apiData = sortedDetails[idx];
            if (apiData) {
              // Get dynamic name from namesData or apiData
              const nameObj = namesData.find(
                (n) =>
                  String(n.id) === String(apiData.template) &&
                  n.name.trim().toLowerCase() !== "unassigned"
              );

              const rawName = nameObj?.name || apiData.template_name;

              const displayName =
                rawName && rawName.trim().toLowerCase() !== "unassigned"
                  ? rawName.trim()
                  : localTpl.name;

              const isFree = Boolean(apiData.is_free);

              const basePrice =
                parseFloat(String(apiData.final_price ?? apiData.price ?? 0)) || 0;

              const originalPrice =
                parseFloat(String(apiData.price ?? 0)) || basePrice;

              const hasDiscount =
                !isFree &&
                (Boolean(apiData.has_discount) || originalPrice > basePrice);

              let discountText = "";
              if (isFree) {
                discountText = "FREE";
              } else if (hasDiscount && originalPrice > basePrice && originalPrice > 0) {
                const percent = Math.round(((originalPrice - basePrice) / originalPrice) * 100);
                discountText = percent > 0 ? `${percent}% OFF` : "SALE";
              } else if (hasDiscount) {
                discountText = "SALE";
              }

              return {
                ...localTpl,
                name: displayName,
                format: localTpl.format,
                basePrice: isFree ? 0 : basePrice,
                baseOriginalPrice: isFree ? 0 : originalPrice,
                isAvailable: true,
                discount: discountText,
              };
            }
            return localTpl;
          });

          setLiveTemplates([...merged].reverse());
        }
      } catch (error) {
        console.warn("Using fallback static templates due to API error", error);
      }
    };
    fetchHomeTemplates();
  }, []);

  return (
    <section className="py-12 sm:py-16 bg-[#F9FAFB] border-b border-[#E8ECF0] overflow-hidden" id="templates">
      <div className="max-w-6xl mx-auto text-center mb-10 sm:mb-12 px-4 sm:px-8">
        <h2 className="text-[clamp(2rem,3.8vw,2.75rem)] font-bold text-brand-charcoal mb-3 tracking-tight font-heading">
          Pick a template and build your resume in minutes!
        </h2>
        <p className="text-base sm:text-lg text-brand-muted max-w-2xl mx-auto">
          Professionally designed, ATS-tested templates that make your experience stand out to hiring managers.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:gap-8 md:grid-cols-2 lg:grid-cols-3 justify-items-center">
          {liveTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              t={{ ...template, uniqueId: String(template.id), originalIndex: template.id - 1 }}
              isActive={true}
              isPriority={true}
              onPreview={() => setPreviewId(template.id)}
            />
          ))}
        </div>
      </div>

      <div className="max-w-3xl mx-auto text-center space-y-4 pt-7 px-4">
        <div className="flex justify-center items-center gap-6 sm:gap-10 text-xs sm:text-sm font-semibold text-brand-slate flex-wrap">
          <span className="flex items-center gap-1.5 text-brand-blue">
            <span className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center">
              <CheckIcon />
            </span>
            100% ATS-Friendly
          </span>
          <span className="flex items-center gap-1.5 text-brand-blue">
            <span className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center">
              <CheckIcon />
            </span>
            Fully Customizable
          </span>
          <span className="flex items-center gap-1.5 text-brand-blue">
            <span className="w-5 h-5 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center">
              <CheckIcon />
            </span>
            Single & Multi-Column
          </span>
        </div>
      </div>

      {/* Preview Modals (Actual Builder Renderers) */}
      {previewId === 1 && (
        <PreviewModalT1
          isOpen={true}
          onClose={() => setPreviewId(null)}
          data={defaultT1Data}
          designSettings={defaultT1DesignSettings}
        />
      )}

      {previewId === 2 && (
        <PreviewModalT2
          isOpen={true}
          onClose={() => setPreviewId(null)}
          data={defaultT2Data}
          designSettings={defaultT2DesignSettings}
        />
      )}

      {previewId === 3 && (
        <>
          <PreviewModalT3
            isOpen={true}
            onClose={() => setPreviewId(null)}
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
    </section>
  );
}
