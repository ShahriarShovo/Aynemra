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

// 1. Local UI Map (Backend doesn't send images/names yet)
const LOCAL_UI_MAP: Record<number, { name: string; category: string; image: string }> = {
  1: { name: "The Professional", category: "Corporate", image: "/landing_page/templates/template-1.png" },
  2: { name: "Modern Tech", category: "Creative", image: "/landing_page/templates/template-2.png" },
  3: { name: "Executive Suite", category: "Corporate", image: "/landing_page/templates/template-3.png" },
};

const DEFAULT_CATEGORIES = ["All", "Corporate", "Creative", "Simple"];

const CheckIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

interface ApiTemplate {
  id: number;
  template: number; // 1, 2, or 3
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

interface CustomCategoryItem {
  id: string;
  name: string;
  templateNameIds: number[];
}

export default function TemplatesPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [categories, setCategories] = useState<string[]>(DEFAULT_CATEGORIES);
  const [categoryMap, setCategoryMap] = useState<Record<number, string>>({});
  const [previewTemplate, setPreviewTemplate] = useState<{ id: number, name: string, image: string } | null>(null);
  
  const [templates, setTemplates] = useState<ApiTemplate[]>([]);
  const [templateNames, setTemplateNames] = useState<ApiTemplateName[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load custom categories from admin storage
  const loadAdminCategories = () => {
    try {
      const stored = localStorage.getItem("aynemra_custom_categories");
      if (stored) {
        const parsed: CustomCategoryItem[] = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const namesList = ["All", ...parsed.map((c) => c.name)];
          setCategories(namesList);

          // Build mapping from templateNameId -> category name
          const mapping: Record<number, string> = {};
          parsed.forEach((cat) => {
            cat.templateNameIds?.forEach((tid) => {
              mapping[tid] = cat.name;
            });
          });
          setCategoryMap(mapping);
        }
      }
    } catch {
      // fallback to DEFAULT_CATEGORIES
    }
  };

  useEffect(() => {
    loadAdminCategories();
    window.addEventListener("admin_categories_updated", loadAdminCategories);
    return () => window.removeEventListener("admin_categories_updated", loadAdminCategories);
  }, []);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const [detailsData, namesData] = await Promise.all([
          fetchClient<ApiTemplate[]>("product/cv-template-details/"),
          fetchClient<ApiTemplateName[]>("product/template-names/").catch(() => []),
        ]);
        setTemplates(detailsData);
        setTemplateNames(namesData);
      } catch (error) {
        console.error("Failed to load templates", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTemplates();
  }, []);

  // Merge backend data with local UI data and dynamic template names & categories
  const mergedTemplates = templates.map((t) => {
    const foundNameObj = templateNames.find((n) => n.id === t.template);
    const dynamicName = foundNameObj?.name || t.template_name || LOCAL_UI_MAP[t.template]?.name || `Template ${t.template}`;
    const dynamicCategory = categoryMap[t.template] || LOCAL_UI_MAP[t.template]?.category || "Corporate";

    return {
      ...t,
      name: dynamicName,
      category: dynamicCategory,
      image: LOCAL_UI_MAP[t.template]?.image || "/landing_page/templates/template-1.png",
    };
  });

  const filteredTemplates = activeCategory === "All" 
    ? mergedTemplates 
    : mergedTemplates.filter(t => t.category === activeCategory);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <div className="mb-10">
        <h1 className="text-3xl font-extrabold text-brand-charcoal tracking-tight mb-2 font-heading">Template Gallery</h1>
        <p className="text-gray-500 text-sm max-w-2xl">
          Choose from our selection of ATS-optimized, professionally designed templates. Switch templates anytime without losing your content.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-3 mb-8">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-5 py-2 rounded-full text-sm font-bold transition-all ${
              activeCategory === cat 
                ? "bg-brand-purple text-white shadow-md" 
                : "bg-white text-gray-600 border border-gray-200 hover:border-brand-purple hover:text-brand-purple"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid Section */}
      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-10 h-10 border-4 border-brand-purple border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredTemplates.map((template) => (
            <div key={template.id} className="group relative bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200 hover:shadow-xl transition-all flex flex-col">
              
              {/* Thumbnail Area */}
              <div className="relative aspect-[1/1.4] bg-gray-100 overflow-hidden">
                <Image 
                  src={template.image} 
                  alt={template.name} 
                  fill 
                  className="object-cover object-top transition-transform duration-700 group-hover:scale-105"
                  style={{ imageRendering: '-webkit-optimize-contrast' }}
                  unoptimized
                />
                
                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-brand-charcoal/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-6 backdrop-blur-sm gap-4">
                  <Link 
                    href={`/builder/template-${template.template}`}
                    className="w-full text-center bg-brand-green hover:bg-brand-green-hover text-white font-bold py-3 px-4 rounded-xl transition-transform transform hover:scale-105 shadow-lg"
                  >
                    Use this template
                  </Link>
                  <button 
                    onClick={() => setPreviewTemplate({ id: template.template, name: template.name, image: template.image })}
                    className="w-full bg-white text-brand-charcoal hover:bg-gray-100 font-bold py-3 px-4 rounded-xl transition-colors shadow-lg"
                  >
                    Preview
                  </button>
                </div>
              </div>

              {/* Info Area */}
              <div className="p-5 border-t border-gray-100">
                <div className="flex justify-between items-center mb-1">
                  <h3 className="font-bold text-gray-900 text-base">{template.name}</h3>
                  
                  {/* Pricing Display */}
                  <div className="text-right">
                    {template.is_free ? (
                      <span className="text-brand-green font-bold text-sm bg-emerald-50 px-2 py-1 rounded">Free</span>
                    ) : (
                      <div className="flex flex-col">
                        {template.has_discount && (
                          <span className="text-xs text-gray-400 line-through">${template.price}</span>
                        )}
                        <span className="text-brand-purple font-bold text-sm">${template.final_price}</span>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{template.category}</p>
                
                {/* Features snippet */}
                <div className="mt-4 flex flex-col gap-1.5">
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="text-brand-green"><CheckIcon /></span>
                    ATS-Friendly format
                  </div>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="text-brand-green"><CheckIcon /></span>
                    Customizable colors
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modals (Actual Builder Renderers) */}
      {previewTemplate?.id === 1 && (
        <PreviewModalT1 isOpen={true} onClose={() => setPreviewTemplate(null)} data={defaultT1Data} designSettings={defaultT1DesignSettings} />
      )}
      {previewTemplate?.id === 2 && (
        <PreviewModalT2 isOpen={true} onClose={() => setPreviewTemplate(null)} data={defaultT2Data as any} designSettings={defaultT2DesignSettings as any} />
      )}
      {previewTemplate?.id === 3 && (
        <>
          <PreviewModalT3 isOpen={true} onClose={() => setPreviewTemplate(null)} data={defaultT3Data} designSettings={defaultT3DesignSettings} sectionOrder={defaultT3Sections.map(s => s.id)} isAtsMode={true} />
          <div id="t3-shared-canvas" aria-hidden style={{ position: 'fixed', top: 0, left: 0, width: 794, opacity: 0, pointerEvents: 'none', zIndex: -1 }}>
            <ResumeCanvasT3 data={defaultT3Data} sectionOrder={defaultT3Sections.map(s => s.id)} activeSection={null} onSectionClick={() => {}} onChange={() => {}} onSectionsChange={() => {}} isAtsMode={true} isPreviewMode={true} designSettings={defaultT3DesignSettings} hideBranding />
          </div>
        </>
      )}
    </div>
  );
}