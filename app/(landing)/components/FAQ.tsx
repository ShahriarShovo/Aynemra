
"use client";

import { useState, useRef, useEffect } from "react";

const faqs = [
  {
    q: "Why is Aynemra the best online resume builder?",
    a: "Aynemra combines CPRW-approved templates and automated ATS matching engines into one seamless editor. Our templates are tested against major tracking systems like Workday, Greenhouse, and Lever to ensure your resume stands out.",
  },
  {
    q: "Is Aynemra free to try?",
    a: "Yes! You can create, edit, and preview your resume completely free with access to our core templates. Upgrade anytime for unlimited PDF downloads and premium customization features.",
  },
  {
    q: "Are the resume templates 100% ATS friendly?",
    a: "Absolutely. Every template uses standardized heading structures, ATS-parsable font stacks, and clean single or two-column layouts that parse smoothly without data corruption.",
  },
  {
    q: "Can I customize the design of my resume?",
    a: "Yes! Aynemra provides a robust editor that allows you to customize fonts, colors, line spacing, and layouts to ensure your resume matches your professional brand.",
  },
  {
    q: "Can I download my resume as a PDF?",
    a: "Yes. All resumes download as vectorized, text-selectable PDF files that preserve exact formatting and ATS readability on all devices.",
  },
];

export default function FAQ() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelTimers = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }

    if (openTimer.current) {
      clearTimeout(openTimer.current);
      openTimer.current = null;
    }
  };

  // Slight delay before opening on hover
  const handleMouseEnter = (idx: number) => {
    cancelTimers();

    openTimer.current = setTimeout(() => {
      setOpenIdx(idx);
      openTimer.current = null;
    }, 150);
  };

  // Delay before closing
  const handleMouseLeave = () => {
    if (openTimer.current) {
      clearTimeout(openTimer.current);
      openTimer.current = null;
    }

    closeTimer.current = setTimeout(() => {
      setOpenIdx(null);
      closeTimer.current = null;
    }, 500);
  };

  useEffect(() => {
    return () => cancelTimers();
  }, []);

  return (
    <section
      className="py-12 sm:py-16 px-4 sm:px-8 bg-[#FAFBFD] border-b border-[#E8ECF0]"
      id="faq"
    >
      <div className="max-w-4xl mx-auto text-center mb-12 sm:mb-14">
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
              onMouseEnter={() => handleMouseEnter(idx)}
              onMouseLeave={handleMouseLeave}
              className={`group bg-white border rounded-2xl overflow-hidden
                transition-all duration-300 ease-out
                ${
                  isOpen
                    ? "border-[#C9C0F0] shadow-[0_8px_30px_rgba(95,77,199,0.08)]"
                    : "border-[#E8ECF0] shadow-sm hover:border-[#D8D0F5] hover:shadow-md"
                }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`faq-answer-${idx}`}
                onClick={() => {
                  cancelTimers();
                  setOpenIdx(isOpen ? null : idx);
                }}
                className={`w-full flex justify-between items-center p-5 sm:p-6 text-left font-bold text-base sm:text-lg font-heading cursor-pointer
                  transition-colors duration-300
                  ${
                    isOpen
                      ? "text-[#5F4DC7]"
                      : "text-brand-charcoal hover:text-[#5F4DC7]"
                  }`}
              >
                <span className="pr-4">{f.q}</span>

                <span
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0
                    transition-all duration-300 ease-out
                    ${
                      isOpen
                        ? "bg-[#5F4DC7] text-white rotate-45 scale-105"
                        : "bg-purple-50 text-[#5F4DC7] group-hover:bg-purple-100"
                    }`}
                >
                  +
                </span>
              </button>

              {/* Smooth animated answer */}
              <div
                id={`faq-answer-${idx}`}
                aria-hidden={!isOpen}
                className={`grid transition-[grid-template-rows,opacity] duration-500 ease-in-out
                  ${
                    isOpen
                      ? "grid-rows-[1fr] opacity-100"
                      : "grid-rows-[0fr] opacity-0"
                  }`}
              >
                <div className="min-h-0 overflow-hidden">
                  <div
                    className={`px-5 sm:px-6 pb-6 pt-4 text-sm sm:text-base text-brand-muted leading-relaxed
                      border-t border-gray-100
                      transition-transform duration-500 ease-out
                      ${
                        isOpen
                          ? "translate-y-0"
                          : "-translate-y-2"
                      }`}
                  >
                    {f.a}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
