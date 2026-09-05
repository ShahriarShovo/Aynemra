"use client";
import React from "react";
import { CheckIcon } from "./templates/Icons";
import { originalTemplates } from "./templates/template-data";
import TemplateCard from "./templates/TemplateCard";

export default function Templates() {
  return (
    <section className="py-24 bg-[#F9FAFB] border-b border-[#E8ECF0] overflow-hidden" id="templates">
      <div className="max-w-6xl mx-auto text-center mb-16 px-4 sm:px-8">
        <h2 className="text-[clamp(2rem,3.8vw,2.75rem)] font-bold text-brand-charcoal mb-4 tracking-tight font-heading">
          Pick a template and build your resume in minutes!
        </h2>
        <p className="text-base sm:text-lg text-brand-muted max-w-2xl mx-auto">
          Professionally designed, ATS-tested templates that make your experience stand out to hiring managers.
        </p>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        <div className="grid gap-8 lg:grid-cols-3 md:grid-cols-2">
          {originalTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              t={{ ...template, uniqueId: String(template.id), originalIndex: template.id - 1 }}
              isActive={true}
              isPriority={true}
            />
          ))}
        </div>
      </div>

      <div className="max-w-3xl mx-auto text-center space-y-6 pt-10 px-4">
        <div className="flex justify-center items-center gap-6 sm:gap-10 text-xs sm:text-sm font-semibold text-brand-slate flex-wrap">
          <span className="flex items-center gap-1.5 text-brand-green">
            <span className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <CheckIcon />
            </span>
            100% ATS-Friendly
          </span>
          <span className="flex items-center gap-1.5 text-brand-green">
            <span className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <CheckIcon />
            </span>
            Fully Customizable
          </span>
          <span className="flex items-center gap-1.5 text-brand-green">
            <span className="w-5 h-5 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center">
              <CheckIcon />
            </span>
            Single & Multi-Column
          </span>
        </div>
      </div>
    </section>
  );
}
