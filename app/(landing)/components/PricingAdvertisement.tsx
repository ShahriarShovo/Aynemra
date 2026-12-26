"use client";
import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";

import { fetchClient } from "@/lib/apiClient";
import { originalTemplates } from "./templates/template-data";

interface ApiTemplateHomePrice {
  id: number;
  price?: number | string | null;
  discount_price?: number | string | null;
  final_price?: number | string | null;
  has_discount?: boolean;
  is_free?: boolean;
}

interface AdPricingState {
  oldPrice: string | null;
  newPrice: string;
  saveBadge: string;
}

function formatBdtAmount(value: number): string {
  return Number.isInteger(value) ? `BDT ${value}` : `BDT ${value.toFixed(2)}`;
}

function buildFallbackPricing(): AdPricingState {
  const paid = originalTemplates.filter((t) => t.basePrice > 0);
  const best = [...paid].sort((a, b) => a.basePrice - b.basePrice)[0] || originalTemplates[0];
  const pct =
    best.baseOriginalPrice > best.basePrice && best.baseOriginalPrice > 0
      ? Math.round(((best.baseOriginalPrice - best.basePrice) / best.baseOriginalPrice) * 100)
      : 0;
  return {
    oldPrice: best.baseOriginalPrice > best.basePrice ? formatBdtAmount(best.baseOriginalPrice) : null,
    newPrice: best.basePrice <= 0 ? "FREE" : formatBdtAmount(best.basePrice),
    saveBadge: pct > 0 ? `SAVE ${pct}% TODAY` : "LIMITED TIME OFFER",
  };
}

const CheckIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="flex-shrink-0">
    <circle cx="12" cy="12" r="12" fill="#0E47CB"/>
    <path d="M16.5 8L10 14.5L7.5 12" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export default function PricingAdvertisement() {
  const [isVisible, setIsVisible] = useState(false);
  const [pricing, setPricing] = useState<AdPricingState>(buildFallbackPricing);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let active = true;
    const loadLivePricing = async () => {
      try {
        const items = await fetchClient<ApiTemplateHomePrice[]>(
          "product/home/cv-templates/",
          { headers: { Authorization: "none" } },
          false,
          false
        );
        if (!active || !Array.isArray(items) || items.length === 0) return;

        const paidItems = items.filter((item) => {
          const finalVal = parseFloat(String(item.final_price ?? item.price ?? 0)) || 0;
          return !item.is_free && finalVal > 0;
        });

        if (paidItems.length === 0) {
          setPricing({ oldPrice: null, newPrice: "FREE", saveBadge: "100% FREE TODAY" });
          return;
        }

        // Prefer discounted template with highest savings, otherwise lowest paid template
        const bestOffer = [...paidItems].sort((a, b) => {
          const aOrig = parseFloat(String(a.price ?? 0)) || 0;
          const aFinal = parseFloat(String(a.final_price ?? a.price ?? 0)) || 0;
          const bOrig = parseFloat(String(b.price ?? 0)) || 0;
          const bFinal = parseFloat(String(b.final_price ?? b.price ?? 0)) || 0;
          const aDisc = aOrig > aFinal ? (aOrig - aFinal) / aOrig : 0;
          const bDisc = bOrig > bFinal ? (bOrig - bFinal) / bOrig : 0;
          if (bDisc !== aDisc) return bDisc - aDisc;
          return aFinal - bFinal;
        })[0];

        const finalVal = parseFloat(String(bestOffer.final_price ?? bestOffer.price ?? 0)) || 0;
        const origVal = parseFloat(String(bestOffer.price ?? 0)) || finalVal;
        const hasDiscount = (Boolean(bestOffer.has_discount) || origVal > finalVal) && origVal > finalVal;
        const pct = hasDiscount && origVal > 0 ? Math.round(((origVal - finalVal) / origVal) * 100) : 0;

        setPricing({
          oldPrice: hasDiscount ? formatBdtAmount(origVal) : null,
          newPrice: formatBdtAmount(finalVal),
          saveBadge: pct > 0 ? `SAVE ${pct}% TODAY` : "SPECIAL OFFER",
        });
      } catch {
        // Keep fallback pricing silently when API is unreachable
      }
    };

    loadLivePricing();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
      }
    },
    { threshold: 0.2 }
  );

  if (sectionRef.current) {
    observer.observe(sectionRef.current);
  }

  return () => observer.disconnect();
}, []);

  return (
    <section 
      ref={sectionRef}
      className="relative w-full py-24 bg-[#0A0F16] flex flex-col items-center justify-center overflow-hidden"
      id="pricing-advertisement"
    >
      <div className={`flex flex-col items-center text-center z-10 transition-all duration-1000 transform transform-gpu will-change-transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        
        {/* Top Badge */}
        <div className="border border-[#1A2533] rounded-full px-4 py-1.5 mb-6">
          <span className="text-[#8492A6] text-xs font-bold tracking-widest uppercase">
            Limited Time Offer
          </span>
        </div>

        {/* Headlines */}
        <h2 className="text-3xl md:text-4xl font-bold text-white font-heading leading-tight mb-2">
          20+ resume templates.
          <br />
          One-time price.
        </h2>

        {/* Pricing */}
        <div className="flex items-center justify-center gap-4 mt-6 mb-8">
          {pricing.oldPrice && (
            <span className="text-[#475569] text-3xl md:text-4xl font-bold line-through font-heading relative top-1 transition-opacity duration-300">
              {pricing.oldPrice}
            </span>
          )}
          <span className="text-[#3B82F6] text-6xl md:text-7xl font-extrabold font-heading leading-none transition-opacity duration-300">
            {pricing.newPrice}
          </span>
        </div>

        {/* Save Badge */}
        <div className="bg-[#0E47CB] text-white font-bold text-sm px-6 py-2 rounded-full mb-12 shadow-[0_0_15px_rgba(14,71,203,0.45)]">
          {pricing.saveBadge}
        </div>
      </div>

      {/* Fanned Images */}
      <div className="relative w-full max-w-[800px] h-[300px] md:h-[400px] flex justify-center items-center mt-4 mb-16">
        
        {/* Left Template */}
        <div className={`absolute w-[180px] md:w-[260px] transition-all duration-1000 delay-200 transform transform-gpu will-change-transform z-10 ${isVisible ? 'translate-x-[-100px] md:translate-x-[-160px] rotate-[-12deg] opacity-100 scale-95' : 'translate-x-0 rotate-0 opacity-0 scale-90'}`}>
          <div className="rounded-xl overflow-hidden shadow-2xl border border-gray-800 bg-[#1A202C]">
             <Image src="/landing_page/templates/template-2.png" width={400} height={560} alt="Resume Template 2" className="w-full h-auto" unoptimized />
          </div>
        </div>

        {/* Right Template */}
        <div className={`absolute w-[180px] md:w-[260px] transition-all duration-1000 delay-300 transform transform-gpu will-change-transform z-10 ${isVisible ? 'translate-x-[100px] md:translate-x-[160px] rotate-[12deg] opacity-100 scale-95' : 'translate-x-0 rotate-0 opacity-0 scale-90'}`}>
          <div className="rounded-xl overflow-hidden shadow-2xl border border-gray-800 bg-[#1A202C]">
             <Image src="/landing_page/templates/template-3.png" width={400} height={560} alt="Resume Template 3" className="w-full h-auto" unoptimized />
          </div>
        </div>

        {/* Center Template */}
        <div className={`absolute w-[200px] md:w-[280px] transition-all duration-1000 delay-500 transform transform-gpu will-change-transform z-20 ${isVisible ? 'translate-y-[-20px] opacity-100 scale-100' : 'translate-y-10 opacity-0 scale-90'}`}>
          <div className="rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-gray-700 bg-white">
             <Image src="/landing_page/templates/template-1.png" width={450} height={630} alt="Resume Template 1" className="w-full h-auto" unoptimized />
          </div>
        </div>
        
      </div>

      <div className={`flex flex-col items-center z-10 w-full max-w-3xl px-6 transition-all duration-1000 delay-700 transform transform-gpu will-change-transform ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        
        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-4 mb-10 w-full">
          <div className="flex items-center gap-3">
            <CheckIcon />
            <span className="text-white text-[15px] font-medium">20+ editable Word files</span>
          </div>
          <div className="flex items-center gap-3">
            <CheckIcon />
            <span className="text-white text-[15px] font-medium">Recruiter-ready formats</span>
          </div>
          <div className="flex items-center gap-3">
            <CheckIcon />
            <span className="text-white text-[15px] font-medium">For every career stage</span>
          </div>
          <div className="flex items-center gap-3">
            <CheckIcon />
            <span className="text-white text-[15px] font-medium">India, GCC & Europe ready</span>
          </div>
        </div>

        {/* CTA Button */}
        <a 
          href="#templates"
          className="bg-[#0E47CB] hover:bg-[#1D5CE5] text-white px-10 py-4 rounded-full text-lg font-bold transition-all shadow-[0_8px_30px_rgba(14,71,203,0.35)] hover:shadow-[0_10px_40px_rgba(14,71,203,0.55)] hover:-translate-y-1 transform transform-gpu"
        >
          GET THE DEAL NOW
        </a>

      </div>
      
    </section>
  );
}
