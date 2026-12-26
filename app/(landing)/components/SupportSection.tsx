"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";

const CoffeeSVG = () => (
  <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-2xl">
    {/* Saucer */}
    <circle cx="50" cy="50" r="45" fill="#F8FAFC" />
    <circle cx="50" cy="50" r="45" stroke="#E2E8F0" strokeWidth="2" />
    {/* Mug Body */}
    <circle cx="50" cy="50" r="35" fill="#FFFFFF" />
    <circle cx="50" cy="50" r="35" stroke="#E2E8F0" strokeWidth="1" />
    {/* Coffee */}
    <circle cx="50" cy="50" r="30" fill="#5C4033" />
    {/* Latte Art / Swirl */}
    <path d="M35 50 Q50 30 65 50 T35 50" fill="none" stroke="#D2B48C" strokeWidth="4" strokeLinecap="round" />
    <path d="M40 60 Q50 75 60 60" fill="none" stroke="#D2B48C" strokeWidth="3" strokeLinecap="round" />
  </svg>
);

const PenSVG = () => (
  <svg viewBox="0 0 200 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto drop-shadow-xl">
    {/* Body */}
    <rect x="30" y="4" width="160" height="12" rx="2" fill="#0E47CB" />
    {/* Detail lines on body */}
    <rect x="30" y="4" width="160" height="3" fill="#60A5FA" opacity="0.5" />
    {/* Cap / End */}
    <rect x="190" y="4" width="10" height="12" rx="2" fill="#0A3499" />
    {/* Tip base */}
    <polygon points="30,4 30,16 10,12 10,8" fill="#CBD5E1" />
    {/* Nib */}
    <polygon points="10,8 10,12 0,10" fill="#333333" />
  </svg>
);

export default function SupportSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-[800px] bg-[#D8F2E3] overflow-hidden flex items-center justify-center py-20"
      id="support"
    >
      {/* Background Dots */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{
          backgroundImage: 'radial-gradient(circle, #A5D6BE 2px, transparent 2px)',
          backgroundSize: '32px 32px'
        }}
      />

      {/* Left Resumes (Animated) */}
      <div className={`hidden lg:block absolute left-[8%] top-[15%] w-[240px] xl:w-[280px] transition-all duration-1000 delay-300 transform transform-gpu will-change-transform backface-hidden ${isVisible ? 'translate-x-0 rotate-[-8deg] opacity-100' : '-translate-x-20 rotate-[-20deg] opacity-0'} z-10`}>
        <Image src="/landing_page/templates/template-1.png" width={450} height={600} alt="Resume" className="w-full h-auto rounded-lg shadow-2xl" unoptimized />
      </div>
      <div className={`hidden lg:block absolute left-[0%] top-[25%] w-[240px] xl:w-[280px] transition-all duration-1000 delay-100 transform transform-gpu will-change-transform backface-hidden ${isVisible ? 'translate-x-0 rotate-[-15deg] opacity-100' : '-translate-x-20 rotate-[-30deg] opacity-0'} z-0`}>
        <Image src="/landing_page/templates/template-2.png" width={450} height={600} alt="Resume" className="w-full h-auto rounded-lg shadow-xl opacity-80" unoptimized />
      </div>

      {/* Right Resume & Props (Animated) */}
      <div className={`hidden lg:block absolute right-[8%] top-[18%] w-[240px] xl:w-[280px] transition-all duration-1000 delay-300 transform transform-gpu will-change-transform backface-hidden ${isVisible ? 'translate-x-0 rotate-[8deg] opacity-100' : 'translate-x-20 rotate-[20deg] opacity-0'} z-10`}>
        <Image src="/landing_page/templates/template-3.png" width={450} height={600} alt="Resume" className="w-full h-auto rounded-lg shadow-2xl" unoptimized />

        {/* Pen */}
        <div className="absolute top-[25%] left-[-20%] w-[140px] rotate-[15deg]">
          <PenSVG />
        </div>

        {/* Coffee */}
        <div className="absolute top-[-5%] left-[-15%] w-[80px]">
          <CoffeeSVG />
        </div>
      </div>

      {/* Central Black Box */}
      <div className={`relative z-30 w-[90%] max-w-[420px] bg-[#2A3036] rounded-[24px] p-6 md:p-8 text-white shadow-2xl transition-all duration-1000 transform transform-gpu will-change-transform backface-hidden ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-16 scale-95'}`}>
        <h2 className="text-[24px] md:text-[28px] font-semibold mb-4 tracking-tight">Dedicated Career Support</h2>
        <p className="text-[#E2E8F0] text-[14px] leading-[1.6] mb-4">
          Create a professional resume effortlessly with our easy-to-use CV builder with ready make templates. Customize every detail with a wide range of fonts, colors, layouts, and formatting options.         </p>
        <p className="text-[#E2E8F0] text-[14px] leading-[1.6] mb-8">
          Explore helpful tools and smart features that make building, editing, and designing your resume simple, flexible, and convenient.</p>


        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full">

          <Link
            href="/#templates"
            className="w-full sm:w-auto min-w-[150px] inline-flex justify-center items-center bg-[#0E47CB] hover:bg-[#0A3499] text-white px-6 py-3 rounded-lg font-medium text-[14px] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg"
          >
            Visit Templates
          </Link>

          <a
            href="#contact"
            className="w-full sm:w-auto min-w-[150px] inline-flex justify-center items-center gap-2 bg-transparent border border-[#475569] hover:border-white text-white px-6 py-3 rounded-lg font-medium text-[14px] transition-all duration-300 hover:-translate-y-0.5"
          >
            <svg
              className="w-4 h-4 flex-shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            Contact Us
          </a>
        </div>
      </div>

      {/* Hands - Anchored to bottom of section */}
      <div className={`absolute bottom-0 left-[50%] -translate-x-[240px] md:-translate-x-[320px] w-[190px] md:w-[270px] transition-all duration-1000 delay-[600ms] transform transform-gpu will-change-transform backface-hidden ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-32 opacity-0'} pointer-events-none z-40`}>
        <Image src="/landing_page/support_sections/left-hand.png" alt="Left hand pointing" width={300} height={400} className="w-full h-auto object-contain" unoptimized />
      </div>

      <div className={`absolute bottom-0 left-[50%] translate-x-[60px] md:translate-x-[120px] w-[160px] md:w-[240px] transition-all duration-1000 delay-[800ms] transform transform-gpu will-change-transform backface-hidden ${isVisible ? 'translate-y-0 opacity-100 -rotate-[10deg]' : 'translate-y-32 opacity-0 -rotate-[10deg]'} pointer-events-none z-40 origin-bottom-right`}>
        <Image src="/landing_page/support_sections/right-hand.png" alt="Right hand pointing" width={300} height={400} className="w-full h-auto object-contain" unoptimized />
      </div>

    </section>
  );
}
