"use client";
import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Template } from "./template-data";

interface TemplateCardProps {
  t: Template & { uniqueId: string; originalIndex: number };
  isActive: boolean;
  isPriority: boolean;
  onPreview?: () => void;
}

export default function TemplateCard({ t, onPreview }: TemplateCardProps) {
  const router = useRouter();
  const [isNavigating, setIsNavigating] = React.useState(false);
  const [pricing, setPricing] = React.useState({ 
    price: `$${t.basePrice.toFixed(2)}`, 
    originalPrice: `$${t.baseOriginalPrice.toFixed(2)}` 
  });

  const handleClick = () => {
    setIsNavigating(true);
    router.push(`/builder/template-${t.id}`);
  };

  React.useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      let multiplier = 1;
      let symbol = "$";

      if (tz === "Asia/Dhaka") {
        multiplier = 120;
        symbol = "৳";
      } else if (tz === "Asia/Calcutta" || tz === "Asia/Kolkata") {
        multiplier = 83;
        symbol = "₹";
      } else if (tz === "Europe/London") {
        multiplier = 0.79;
        symbol = "£";
      } else if (tz.startsWith("Europe/")) {
        multiplier = 0.92;
        symbol = "€";
      } else if (tz.startsWith("Australia/")) {
        multiplier = 1.5;
        symbol = "A$";
      } else if (tz.startsWith("America/Toronto") || tz.startsWith("America/Vancouver")) {
        multiplier = 1.35;
        symbol = "C$";
      }

      const formatValue = (base: number) => {
         if (base === 0) return "FREE";
         const calculated = base * multiplier;
         if (calculated >= 100) {
           return `${symbol}${Math.round(calculated)}`;
         }
         return `${symbol}${calculated.toFixed(2)}`;
      };

      const isFree = t.basePrice === 0 || t.discount === "FREE";

      setPricing({
        price: isFree ? "FREE" : formatValue(t.basePrice),
        originalPrice: isFree && t.baseOriginalPrice === 0 ? "" : formatValue(t.baseOriginalPrice),
      });
    } catch (e) {
      console.warn("Pricing format error", e);
    }
  }, [t.basePrice, t.baseOriginalPrice]);

  return (
    <>
      {isNavigating && (
        <div className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-white/70 backdrop-blur-md transition-all duration-300">
          <span className="loader scale-150"></span>
          <p className="mt-8 text-lg font-medium text-gray-700 animate-pulse">Loading template...</p>
        </div>
      )}
      <div className="group/card relative w-full max-w-[370px] mx-auto rounded-[28px] border border-gray-100 bg-white p-4 shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_20px_40px_rgb(45,192,141,0.12)] hover:border-emerald-100">
        
        {/* Discount Badge */}
        {t.discount && (
          <div className="absolute top-7 left-7 z-20 bg-gradient-to-r from-[#2DC08D] to-[#25A175] text-white text-[10px] font-bold px-3 py-1.5 rounded-full uppercase tracking-wider shadow-md backdrop-blur-sm pointer-events-none">
            {t.discount}
          </div>
        )}

        <div 
          onClick={onPreview}
          className="overflow-hidden rounded-[20px] border border-gray-100 bg-gray-50 mb-5 relative group-hover/card:border-emerald-50 transition-colors duration-500 cursor-pointer"
        >
          <div className="relative aspect-[1/1.42] w-full overflow-hidden">
            <Image
              src={t.src}
              alt={`${t.name} template`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 370px"
              className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover/card:scale-105"
              style={{ imageRendering: '-webkit-optimize-contrast' }}
              unoptimized
              priority={t.id <= 3}
            />
            {/* Overlay on hover */}
            <div className="absolute inset-0 bg-gray-900/35 opacity-0 transition-opacity duration-300 group-hover/card:opacity-100 flex flex-col items-center justify-center backdrop-blur-[2px] gap-2">
              <button 
                type="button"
                onClick={(e) => { e.stopPropagation(); onPreview?.(); }}
                className="bg-white text-gray-900 font-bold py-2.5 px-6 rounded-full shadow-lg transform translate-y-3 transition-all duration-300 group-hover/card:translate-y-0 hover:bg-gray-100 hover:scale-105 flex items-center gap-2 text-sm"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                Preview Template
              </button>
              <span className="text-white text-[11px] font-semibold opacity-90 drop-shadow">Click to inspect</span>
            </div>
          </div>
        </div>

        {/* Product Details */}
        <div className="px-2 pb-2">
          <div className="flex justify-between items-end mb-2">
            <div>
              <p className="text-[11px] text-gray-400 font-bold uppercase tracking-wider mb-1">{t.format} Format</p>
              <h3 className="font-extrabold text-gray-900 text-[17px] leading-tight">{t.name}</h3>
            </div>
            <div className="text-right flex flex-col items-end justify-end">
              {pricing.originalPrice && (pricing.price !== pricing.originalPrice) && (
                <span className="block text-gray-400 text-[11px] font-bold line-through mb-0.5">{pricing.originalPrice}</span>
              )}
              <span className={`block text-[19px] font-black leading-none ${pricing.price === "FREE" ? "text-brand-purple" : "text-[#2DC08D]"}`}>
                {pricing.price}
              </span>
            </div>
          </div>

          <button
            onClick={handleClick}
            disabled={isNavigating}
            className="mt-5 w-full rounded-2xl bg-[#111827] px-4 py-3.5 text-[14px] font-bold text-white shadow-md transition-all duration-300 hover:bg-[#2DC08D] hover:shadow-[0_8px_20px_rgb(45,192,141,0.3)] hover:-translate-y-0.5 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:transform-none flex items-center justify-center gap-2"
          >
            {isNavigating ? "Starting..." : "Get This Template"}
          </button>
        </div>
      </div>
    </>
  );
}
