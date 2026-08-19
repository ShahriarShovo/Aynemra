"use client";
import { useState } from "react";

const HelpCircleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-brand-purple">
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

const faqs = [
  {
    q: "Why is Aynemra the best online resume builder?",
    a: "Aynemra combines CPRW-approved templates, instant AI line rewriters, and automated ATS matching engines into one seamless editor. Our templates are tested against major tracking systems like Workday, Greenhouse, and Lever.",
  },
  {
    q: "Is Aynemra free to try?",
    a: "Yes! You can create, edit, and preview your resume completely free with access to core templates and AI assistance. Upgrade anytime for unlimited PDF downloads and 1-click job tailoring.",
  },
  {
    q: "Are the resume templates 100% ATS friendly?",
    a: "Yes. Every template uses standardized heading structures, ATS-parsable font stacks, and clean single or two-column layouts that parse smoothly without data corruption.",
  },
  {
    q: "How does the 1-Click Job Tailoring work?",
    a: "Simply paste the job description you are applying for. Aynemra compares your current resume against the job requirements, identifies missing keywords, and rewrites bullet points to match.",
  },
  {
    q: "Can I download my resume as a PDF?",
    a: "Yes. All resumes download as vectorized, text-selectable PDF files that preserve exact formatting and ATS readability on all devices.",
  },
];

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="py-24 px-4 sm:px-8 bg-[#FAFBFD] border-b border-[#E8ECF0]" id="faq">
      <div className="max-w-4xl mx-auto text-center mb-16">
        <span className="inline-flex items-center gap-2 bg-purple-50 text-brand-purple border border-purple-100 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider mb-4">
          <HelpCircleIcon /> Common Questions
        </span>
        <h2 className="text-[clamp(2rem,3.8vw,2.75rem)] font-bold text-brand-charcoal mb-4 tracking-tight font-heading">
          Frequently Asked Questions
        </h2>
        <p className="text-base sm:text-lg text-brand-muted max-w-xl mx-auto">
          Everything you need to know about building your resume with Aynemra.
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-4">
        {faqs.map((f, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div
              key={idx}
              className="bg-white border border-[#E8ECF0] rounded-2xl overflow-hidden transition-all shadow-sm"
            >
              <button
                className="w-full flex justify-between items-center p-6 text-left font-bold text-base sm:text-lg text-brand-charcoal hover:text-[#5F4DC7] transition-colors cursor-pointer font-heading"
                onClick={() => setOpenIdx(isOpen ? null : idx)}
              >
                <span className="pr-4">{f.q}</span>
                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0 transition-transform ${
                    isOpen ? "bg-[#5F4DC7] text-white rotate-45" : "bg-purple-50 text-[#5F4DC7]"
                  }`}
                >
                  +
                </span>
              </button>

              {isOpen && (
                <div className="px-6 pb-6 text-sm sm:text-base text-brand-muted leading-relaxed border-t border-gray-100 pt-4">
                  {f.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
