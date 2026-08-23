"use client";
import React, { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="w-3 h-3 text-brand-green">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const ChevronLeftIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
);

const ChevronRightIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
);

const originalTemplates = [
  { id: 1, src: "/landing_page/templates/template-1.png", name: "Executive Pro" },
  { id: 2, src: "/landing_page/templates/template-2.png", name: "Modern Tech" },
  { id: 3, src: "/landing_page/templates/template-3.png", name: "Classic Finance" },
  { id: 4, src: "/landing_page/templates/template-4.png", name: "Creative Design" },
  { id: 5, src: "/landing_page/templates/template-5.png", name: "Minimal Data" },
  { id: 6, src: "/landing_page/templates/template-6.png", name: "Director Elite" },
];

const MULTIPLIER = 100; // Massive array for seamless infinite looping
const infiniteTemplates = Array.from({ length: MULTIPLIER }, (_, i) => 
  originalTemplates.map(t => ({ ...t, uniqueId: `${i}-${t.id}`, originalIndex: t.id - 1 }))
).flat();

export default function Templates() {
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);
  const isProgrammaticScroll = useRef(false);
  const scrollTimeout = useRef<NodeJS.Timeout | null>(null);

  const middleStart = Math.floor(MULTIPLIER / 2) * originalTemplates.length;
  const [activeIndex, setActiveIndex] = useState(middleStart);
  const [isMounted, setIsMounted] = useState(false);

  const lockManualScrollEvent = () => {
    isProgrammaticScroll.current = true;
    if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
    scrollTimeout.current = setTimeout(() => {
      isProgrammaticScroll.current = false;
    }, 800);
  };

  const jumpToMiddleIfNeeded = (currentIndex: number) => {
    if (!scrollRef.current) return;
    const container = scrollRef.current;

    if (currentIndex < 10 || currentIndex > infiniteTemplates.length - 10) {
      const currentOriginal = currentIndex % originalTemplates.length;
      const newMiddleIndex = middleStart + currentOriginal;

      setTimeout(() => {
        if (container) {
          const cardWidth = window.innerWidth < 640 ? 260 : 300;
          const gap = 32;

          isProgrammaticScroll.current = true;
          container.scrollLeft = newMiddleIndex * (cardWidth + gap);
          setActiveIndex(newMiddleIndex);

          if (scrollTimeout.current) clearTimeout(scrollTimeout.current);
          scrollTimeout.current = setTimeout(() => {
            isProgrammaticScroll.current = false;
          }, 100);
        }
      }, 700);
    }
  };

  const handleNext = useCallback(() => {
    if (scrollRef.current) {
      lockManualScrollEvent();
      const container = scrollRef.current;
      const cardWidth = window.innerWidth < 640 ? 260 : 300;
      const gap = 32;

      const nextIndex = activeIndex + 1;
      container.scrollBy({ left: cardWidth + gap, behavior: 'smooth' });
      setActiveIndex(nextIndex);
      jumpToMiddleIfNeeded(nextIndex);
    }
  }, [activeIndex]);

  const handlePrev = useCallback(() => {
    if (scrollRef.current) {
      lockManualScrollEvent();
      const container = scrollRef.current;
      const cardWidth = window.innerWidth < 640 ? 260 : 300;
      const gap = 32;

      const prevIndex = activeIndex - 1;
      container.scrollBy({ left: -(cardWidth + gap), behavior: 'smooth' });
      setActiveIndex(prevIndex);
      jumpToMiddleIfNeeded(prevIndex);
    }
  }, [activeIndex]);

  useEffect(() => {
    if (scrollRef.current) {
      const container = scrollRef.current;
      const cardWidth = window.innerWidth < 640 ? 260 : 300;
      const gap = 32;

      container.scrollLeft = activeIndex * (cardWidth + gap);

      requestAnimationFrame(() => {
        setIsMounted(true);
      });
    }
  }, [activeIndex]);

  useEffect(() => {
    if (!isMounted) return;
    const timer = setInterval(() => {
      handleNext();
    }, 4500);
    return () => clearInterval(timer);
  }, [handleNext, isMounted]);

  const handleManualScroll = () => {
    if (scrollRef.current && !isProgrammaticScroll.current) {
      const scrollLeft = scrollRef.current.scrollLeft;
      const cardWidth = window.innerWidth < 640 ? 260 : 300;
      const gap = 32;
      const newIndex = Math.round(scrollLeft / (cardWidth + gap));

      if (newIndex !== activeIndex && newIndex >= 0 && newIndex < infiniteTemplates.length) {
        setActiveIndex(newIndex);
      }
    }
  };

  const handleDotClick = (i: number) => {
    lockManualScrollEvent();
    const currentOriginal = activeIndex % originalTemplates.length;
    let diff = i - currentOriginal;

    if (diff > originalTemplates.length / 2) diff -= originalTemplates.length;
    if (diff < -originalTemplates.length / 2) diff += originalTemplates.length;

    const targetIndex = activeIndex + diff;

    if (scrollRef.current) {
       const container = scrollRef.current;
       const cardWidth = window.innerWidth < 640 ? 260 : 300;
       const gap = 32;
       container.scrollTo({ left: targetIndex * (cardWidth + gap), behavior: 'smooth' });
       setActiveIndex(targetIndex);
       jumpToMiddleIfNeeded(targetIndex);
    }
  };

  return (
    <section className="py-24 bg-[#F9FAFB] border-b border-[#E8ECF0] overflow-hidden" id="templates">
      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>

      <div className="max-w-6xl mx-auto text-center mb-16 px-4 sm:px-8">
        <h2 className="text-[clamp(2rem,3.8vw,2.75rem)] font-bold text-brand-charcoal mb-4 tracking-tight font-heading">
          Pick a template and build your resume in minutes!
        </h2>
        <p className="text-base sm:text-lg text-brand-muted max-w-2xl mx-auto">
          Professionally designed, ATS-tested templates that make your experience stand out to hiring managers.
        </p>
      </div>

      <div 
        className="relative max-w-[1400px] mx-auto group"
        style={{ opacity: isMounted ? 1 : 0, transition: 'opacity 0.6s ease-in-out' }}
      >
        <button 
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-brand-charcoal/40 hover:bg-brand-charcoal/60 text-white flex items-center justify-center backdrop-blur-md transition-all opacity-0 group-hover:opacity-100"
          aria-label="Previous template"
        >
          <ChevronLeftIcon />
        </button>
        <button 
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-brand-charcoal/40 hover:bg-brand-charcoal/60 text-white flex items-center justify-center backdrop-blur-md transition-all opacity-0 group-hover:opacity-100"
          aria-label="Next template"
        >
          <ChevronRightIcon />
        </button>

        <div 
          ref={scrollRef}
          onScroll={handleManualScroll}
          className="flex gap-8 overflow-x-auto snap-x snap-mandatory hide-scrollbar px-[calc(50vw-130px)] sm:px-[calc(50vw-150px)] pb-12"
          style={{ paddingLeft: 'max(16px, calc(50vw - 150px))', paddingRight: 'max(16px, calc(50vw - 150px))' }}
        >
          {infiniteTemplates.map((t, index) => {
            const isActive = index === activeIndex;
            const isPriority = index >= middleStart - 1 && index <= middleStart + 3;
            
            return (
              <div
                key={t.uniqueId}
                className={`group/card w-[260px] sm:w-[300px] shrink-0 snap-center bg-[#EEF2F6] hover:bg-[#E5F5F1] rounded-[24px] p-4 sm:p-6 transition-all duration-500 relative flex flex-col justify-center items-center cursor-pointer ${isActive ? 'scale-100 shadow-xl' : 'scale-95 opacity-80'}`}
              >
                <button
                  type="button"
                  onClick={() => router.push('/builder/template-1')}
                  className="w-full text-left"
                  aria-label={`Open ${t.name} template`}
                >
                  <div className="relative overflow-hidden rounded-[18px] border border-[#DDE7EE] bg-white shadow-sm mb-4">
                    <Image
                      src={t.src}
                      alt={t.name}
                      width={300}
                      height={380}
                      className="w-full h-[240px] sm:h-[280px] object-cover"
                      priority={isPriority}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[14px] font-bold text-brand-charcoal">{t.name}</span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-brand-green/10 px-2 py-1 text-[10px] font-bold text-brand-green">
                      <CheckIcon /> ATS ready
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        <div className="flex justify-center gap-2 mt-2 pb-2">
          {originalTemplates.map((template, i) => (
            <button
              key={template.id}
              type="button"
              onClick={() => handleDotClick(i)}
              className={`h-2.5 rounded-full transition-all ${
                i === activeIndex % originalTemplates.length ? 'w-8 bg-brand-green' : 'w-2.5 bg-gray-300 hover:bg-gray-400'
              }`}
              aria-label={`Go to template ${template.name}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
