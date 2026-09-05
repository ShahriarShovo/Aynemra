"use client";
import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Template } from "./template-data";

interface TemplateCardProps {
  t: Template & { uniqueId: string; originalIndex: number };
  isActive: boolean;
  isPriority: boolean;
}

export default function TemplateCard({ t }: TemplateCardProps) {
  const router = useRouter();

  const handleClick = () => {
    if (!t.isAvailable) return;
    router.push(`/builder/${t.id}`);
  };

  return (
    <div className="group/card relative w-[260px] sm:w-[300px] shrink-0 rounded-[26px] border border-[#E5ECF4] bg-[#F6F8FB] p-3 shadow-[0_18px_35px_rgba(15,23,42,0.08)] transition-all duration-300 hover:-translate-y-1 hover:border-[#EFF4F8] hover:bg-[#EFF4F8] hover:shadow-[0_22px_45px_rgba(15,23,42,0.12)]">
      <div className="overflow-hidden rounded-[20px] border border-[#E5ECF4] bg-white p-2 transition-colors duration-300 group-hover/card:border-[#EFF4F8]">
        <div className="relative aspect-[1/1.42] w-full overflow-hidden rounded-[16px]">
          <Image
            src={t.src}
            alt={`${t.name} template`}
            fill
            sizes="(max-width: 640px) 260px, 300px"
            className="h-full w-full object-cover object-top transition-transform duration-500 group-hover/card:scale-[1.02]"
            unoptimized
            priority={t.id <= 3}
          />

          <div className="absolute inset-0 bg-gradient-to-b from-white/0 via-white/0 to-slate-950/10" />

          <div className="absolute inset-x-0 bottom-0 z-10 flex justify-center overflow-hidden pb-4">
            <button
              onClick={handleClick}
              className="pointer-events-none translate-y-8 rounded-xl bg-[#2DC08D] px-5 py-2.5 text-[12px] font-bold text-white opacity-0 shadow-lg shadow-emerald-200 transition-all duration-300 group-hover/card:pointer-events-auto group-hover/card:translate-y-0 group-hover/card:opacity-100 hover:bg-[#25A175]"
            >
              Start With This Template
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
