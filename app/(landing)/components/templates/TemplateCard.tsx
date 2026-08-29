"use client";
import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Template } from "./template-data";

interface TemplateCardProps {
  t: Template & { uniqueId: string; originalIndex: number };
  isActive: boolean;
  isPriority: boolean;
}

export default function TemplateCard({ t, isActive, isPriority }: TemplateCardProps) {
  const router = useRouter();
  const [comingSoonId, setComingSoonId] = useState<string | null>(null);

  const handleClick = () => {
    if (t.isAvailable) {
      router.push(`/builder/${t.originalIndex + 1}`);
    } else {
      setComingSoonId(t.uniqueId);
      setTimeout(() => setComingSoonId(null), 2000);
    }
  };

  return (
    <div
      className={`group/card w-[260px] sm:w-[300px] shrink-0 snap-center bg-[#EEF2F6] hover:bg-[#E5F5F1] rounded-[24px] p-4 sm:p-6 transition-all duration-500 relative flex flex-col justify-center items-center cursor-pointer ${isActive ? 'scale-100 shadow-xl' : 'scale-95 opacity-80'}`}
    >
      {/* Paper Resume Document */}
      <div className="relative w-full aspect-[1/1.414] bg-white rounded-md shadow-[0_5px_15px_-3px_rgba(0,0,0,0.1)] overflow-hidden">
        <Image
          src={t.src}
          alt={`${t.name} template`}
          fill
          sizes="(max-width: 640px) 260px, 300px"
          className="object-cover object-top"
          unoptimized 
          priority={isPriority}
        />
        {/* Overlay for inactive cards */}
        {!isActive && <div className="absolute inset-0 bg-white/20 transition-opacity"></div>}
      </div>



      {/* Hover Action Button */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 transition-all duration-300 opacity-0 translate-y-4 group-hover/card:opacity-100 group-hover/card:translate-y-0">
        <button
          onClick={handleClick}
          className={`${comingSoonId === t.uniqueId ? 'bg-orange-500 hover:bg-orange-600' : 'bg-[#2DC08D] hover:bg-[#25A175]'} text-white font-bold py-3 px-6 rounded-md shadow-lg text-[15px] whitespace-nowrap transition-colors`}
        >
          {comingSoonId === t.uniqueId ? 'Coming Soon!' : 'Start With This Template'}
        </button>
      </div>
    </div>
  );
}
