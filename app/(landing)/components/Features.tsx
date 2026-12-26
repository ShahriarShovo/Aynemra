"use client";
import React, { useEffect, useRef, useState } from "react";

// Icons matching the reference image
const ContactCardIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="text-[#0E47CB]">
    <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm5 12H7v-1.5c0-1.66 3.33-2.5 5-2.5s5 .84 5 2.5V18z"/>
  </svg>
);



const TreeIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="text-[#0E47CB]">
    <path d="M18 15h-3v-2h-6v2H6v4h3v-2h6v2h3v-4zm-1-6h-3V5h-4v4H7v4h3v-2h4v2h3V9z"/>
  </svg>
);

const RocketIcon = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="text-[#0E47CB]">
    <path d="M13.13 2.13c-.4-.4-1.04-.4-1.44 0l-8.49 8.49c-.4.4-.4 1.04 0 1.44l1.75 1.76c.4.4 1.04.4 1.44 0l1.05-1.05 3.19 3.19-1.05 1.05c-.4.4-.4 1.04 0 1.44l1.76 1.75c.4.4 1.04.4 1.44 0l8.49-8.49c.4-.4.4-1.04 0-1.44l-1.75-1.76c-.4-.4-1.04-.4-1.44 0l-1.05 1.05-3.19-3.19 1.05-1.05c.4-.4.4-1.04 0-1.44l-1.76-1.75z"/>
  </svg>
);

export default function Features() {
  const [isInView, setIsInView] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
        }
      },
      { threshold: 0.2 } // Trigger when 20% of section is visible
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }
    return () => observer.disconnect();
  }, []);

  const cards = [
    { icon: <ContactCardIcon />, text: "Readable contact information", delay: "0ms", align: "ml-8 lg:ml-28" },
    { icon: <TreeIcon />, text: "Full experience section parsing", delay: "300ms", align: "ml-16 lg:ml-52" },
    { icon: <RocketIcon />, text: "Optimized skills section", delay: "600ms", align: "ml-24 lg:ml-80" },
  ];

  return (
    <section 
      ref={sectionRef} 
      className="relative overflow-hidden bg-[#2D3639] py-24 sm:py-32"
      id="features"
    >
      <style>{`
        @keyframes ray-float {
          0%, 100% { transform: translateY(-40px); }
          50% { transform: translateY(40px); }
        }
        .animate-ray-float {
          animation: ray-float 7s ease-in-out infinite;
        }
      `}</style>

      {/* Ambient Glowing Orbs */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-[#2563EB] opacity-[0.22] blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-[#0EA5E9] opacity-[0.15] blur-[150px] rounded-full"></div>
      </div>

      {/* 3D Moving Ray Background */}
      <div className="absolute right-[-40%] sm:right-[-20%] top-0 bottom-0 w-[120%] sm:w-[80%] pointer-events-none flex items-center justify-center opacity-40 sm:opacity-50 z-0">
        <div className="w-full h-[150%] animate-ray-float" style={{ perspective: '1000px' }}>
          <svg 
            width="100%" 
            height="100%" 
            viewBox="0 0 500 800" 
            fill="none" 
            preserveAspectRatio="none"
            style={{ transform: 'rotateY(-45deg) rotateX(15deg) scale(1.5)' }}
          >
            <path d="M-100,800 C200,600 300,200 600,-100" stroke="rgba(255,255,255,0.4)" strokeWidth="1" fill="none"/>
            <path d="M-50,850 C250,650 350,250 650,-50" stroke="rgba(255,255,255,0.8)" strokeWidth="2" fill="none"/>
            <path d="M0,900 C300,700 400,300 700,0" stroke="rgba(255,255,255,0.3)" strokeWidth="1" fill="none"/>
          </svg>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-8 items-center">
        
        {/* Left Content */}
        <div className="space-y-6 max-w-2xl">
          <h2 className="text-[clamp(2.25rem,4vw,3.5rem)] font-bold text-white leading-[1.15] tracking-tight font-heading">
            Resumes optimized for Applicant Tracking Systems (ATS)
          </h2>
          <p className="text-gray-300 text-[17px] sm:text-lg leading-relaxed font-medium">
            We test every Aynemra template against the major Applicant Tracking Systems (ATS), so your resume parses cleanly instead of getting garbled on the way in. Clean layouts, readable fonts, and standard section titles keep your details intact for the software. And because Certified Professional Résumé Writers review every template, it reads just as well for the recruiter who opens it next.
          </p>
          <div className="pt-4">
            <a
              href="#templates"
              className="inline-block bg-brand-blue hover:bg-brand-blue-hover text-white font-bold py-3.5 px-8 rounded-md border border-blue-400/25 shadow-[0_4px_14px_rgba(14,71,203,0.45)] transition-all"
            >
              Build an ATS-Friendly Resume
            </a>
          </div>
        </div>

        {/* Right Cards (Staggered Slide-In) */}
        <div className="flex flex-col gap-6 sm:gap-10 pt-8 lg:pt-0 overflow-visible">
          {cards.map((card, idx) => (
            <div 
              key={idx}
              className={`flex items-center gap-4 p-2 pr-5 rounded-xl bg-white/5 backdrop-blur-md border border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.12)] w-max transition-all duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] transform transform-gpu will-change-transform backface-hidden ${isInView ? 'translate-x-0 opacity-100' : 'translate-x-[100vw] opacity-0'} ${card.align}`}
              style={{ transitionDelay: card.delay }}
            >
              <div className="bg-white p-3.5 rounded-[12px] shadow-sm">
                {card.icon}
              </div>
              <span className="text-white font-bold text-[15px] sm:text-[17px] tracking-wide">
                {card.text}
              </span>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
