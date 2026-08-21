"use client";
import React from "react";

const GreenStar = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <rect width="24" height="24" rx="5" fill="#38C795" />
    <path d="M12 16.2l-3.8 2.3 1-4.4-3.4-2.9 4.5-.4 1.7-4.1 1.7 4.1 4.5.4-3.4 2.9 1 4.4L12 16.2z" fill="white" />
  </svg>
);

const GrayStar = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <rect width="24" height="24" rx="5" fill="#D1D5DB" />
    <path d="M12 16.2l-3.8 2.3 1-4.4-3.4-2.9 4.5-.4 1.7-4.1 1.7 4.1 4.5.4-3.4 2.9 1 4.4L12 16.2z" fill="white" />
  </svg>
);

const ReviewCard = ({ rating, time, text, name, className, delay }: { rating: number, time: string, text: string, name: string, className?: string, delay: string }) => (
  <div 
    className={`bg-white p-6 rounded-[12px] shadow-[0_8px_30px_rgba(0,0,0,0.06)] w-full sm:w-[330px] flex flex-col gap-3.5 z-10 hover:shadow-[0_12px_40px_rgba(0,0,0,0.12)] transition-shadow backface-hidden transform-gpu ${className}`}
    style={{ animation: `float-card 10s ease-in-out infinite`, animationDelay: delay }}
  >
    <div className="flex gap-[4px]">
      {[...Array(5)].map((_, i) => i < rating ? <GreenStar key={i}/> : <GrayStar key={i}/>)}
    </div>
    <span className="text-[13px] text-gray-500 font-medium tracking-wide">{time}</span>
    <p className="text-[14px] text-[#333] leading-relaxed font-medium">{text}</p>
    <span className="text-[13px] font-bold text-gray-900 mt-2">— {name}</span>
  </div>
);

export default function Testimonials() {
  return (
    <section className="relative overflow-hidden bg-[#FAFBFC] min-h-[900px] flex items-center justify-center py-20 border-b border-[#E8ECF0]" id="reviews">
      <style>{`
        @keyframes float-card {
          0%, 100% { transform: translateY(0) translateZ(0); }
          50% { transform: translateY(-15px) translateZ(0); }
        }
        @keyframes blob1 {
          0%, 100% { transform: translate(0, 0) scale(1) rotate(0deg) translateZ(0); }
          33% { transform: translate(30px, -50px) scale(1.1) rotate(5deg) translateZ(0); }
          66% { transform: translate(-20px, 20px) scale(0.9) rotate(-5deg) translateZ(0); }
        }
        @keyframes blob2 {
          0%, 100% { transform: translate(0, 0) scale(1) rotate(0deg) translateZ(0); }
          33% { transform: translate(-40px, 60px) scale(1.15) rotate(-5deg) translateZ(0); }
          66% { transform: translate(30px, -30px) scale(0.85) rotate(5deg) translateZ(0); }
        }
        .animate-blob1 { animation: blob1 18s infinite alternate ease-in-out; }
        .animate-blob2 { animation: blob2 22s infinite alternate ease-in-out; }
      `}</style>

      {/* 3D Floating Gradient Backgrounds */}
      <div className="absolute inset-0 w-full h-full pointer-events-none flex justify-center items-center z-0 overflow-hidden">
        {/* Top-Right Blob (Pink/Purple) */}
        <div 
          className="absolute right-[-5%] sm:right-[10%] top-[15%] w-[650px] h-[550px] rounded-[50%_50%_40%_60%] opacity-90 blur-[40px] animate-blob1 transform-gpu will-change-transform backface-hidden"
          style={{ background: 'linear-gradient(135deg, #F3C4AD, #E4A6B9, #B791C7)' }}
        />
        {/* Bottom-Left Blob (Blue/Indigo) */}
        <div 
          className="absolute left-[-5%] sm:left-[10%] bottom-[15%] w-[600px] h-[500px] rounded-[40%_60%_70%_30%] opacity-90 blur-[40px] animate-blob2 transform-gpu will-change-transform backface-hidden"
          style={{ background: 'linear-gradient(135deg, #9DB4DA, #C5B6DF, #ECC0CB)' }}
        />
      </div>

      <div className="max-w-7xl mx-auto w-full px-4 sm:px-8 relative z-10 lg:h-[750px] flex flex-col lg:block">
        
        {/* Title (Mobile flow, Desktop absolute) */}
        <div className="lg:absolute lg:top-[8%] lg:left-[2%] max-w-[550px] mb-12 lg:mb-0 text-center lg:text-left z-20">
          <h2 className="text-[clamp(1.75rem,3.5vw,2.5rem)] font-semibold text-[#1F2937] leading-[1.2] tracking-tight font-heading">
            Trusted by executives &<br className="hidden lg:block"/> senior professionals
          </h2>
        </div>

        {/* Mobile View: Stacked Cards */}
        <div className="lg:hidden flex flex-col gap-6 items-center w-full z-20">
          <ReviewCard rating={5} time="3 hours ago" text="Good templates to choose from" name="Anonymous" delay="0s" />
          
          <div className="bg-white/95 border border-white/50 p-6 rounded-[12px] w-full max-w-[330px] shadow-[0_8px_30px_rgba(0,0,0,0.06)]">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex gap-[4px]"><GreenStar/><GreenStar/><GreenStar/><GreenStar/><GrayStar/></div>
              <span className="text-[13px] font-extrabold text-gray-800">4.5 <span className="font-semibold text-gray-600">Rating</span></span>
            </div>
            <p className="text-[17px] font-bold text-gray-800 leading-snug">
              5,321 happy customers shared their experience.
            </p>
          </div>

          <ReviewCard rating={5} time="2 days ago" text="It is such an easy to use app, and great customization options available." name="'Tanishq'" delay="0s" />
          <ReviewCard rating={5} time="23 hours ago" text="Fantastic product from great people. I used this service and got the job I was hoping for. When I needed to ask questions the people at Aynemra were..." name="'Elisa'" delay="0s" />
          <ReviewCard rating={5} time="5 days ago" text="Thank you very much" name="Sarah" delay="0s" />
          
          <div className="mt-4 bg-white/95 text-center py-5 px-8 rounded-[12px] border border-white/60 shadow-[0_8px_30px_rgba(0,0,0,0.06)] w-full max-w-[330px]">
            <p className="text-[#4B5563] text-[15px] font-medium">Read reviews or leave yours at:</p>
            <a href="#" className="text-[#5F4DC7] font-bold mt-1 inline-flex items-center gap-1 hover:underline">
              Reviews.io 
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
          </div>
        </div>

        {/* Desktop View: Scattered Absolute Floating Cards */}
        <div className="hidden lg:block w-full h-full relative">
          
          {/* Top Left Card */}
          <ReviewCard 
            rating={5} time="3 hours ago" text="Good templates to choose from" name="Anonymous" 
            className="absolute top-[34%] left-[2%]" delay="0s" 
          />
          
          {/* Bottom Left Card */}
          <ReviewCard 
            rating={5} time="23 hours ago" text="Fantastic product from great people. I used this service and got the job I was hoping for. When I needed to ask questions the people at Aynemra were..." name="'Elisa'" 
            className="absolute top-[62%] left-[4%]" delay="1s" 
          />

          {/* Center Glass Card (5,321 happy customers) */}
          <div 
            className="absolute top-[25%] left-[36%] bg-white/95 border border-white/50 p-6 rounded-[12px] w-[300px] shadow-[0_12px_40px_rgba(0,0,0,0.08)] z-10 hover:bg-white transition-colors backface-hidden transform-gpu"
            style={{ animation: `float-card 11s ease-in-out infinite`, animationDelay: '2s' }}
          >
            <div className="flex items-center gap-2 mb-3">
              <div className="flex gap-[4px]"><GreenStar/><GreenStar/><GreenStar/><GreenStar/><GrayStar/></div>
              <span className="text-[13px] font-extrabold text-gray-800">4.5 <span className="font-semibold text-gray-600">Rating</span></span>
            </div>
            <p className="text-[17px] font-bold text-gray-800 leading-snug">
              5,321 happy customers shared their experience.
            </p>
          </div>

          {/* Center Bottom Card */}
          <ReviewCard 
            rating={5} time="2 days ago" text="It is such an easy to use app, and great customization options available." name="'Tanishq'" 
            className="absolute top-[52%] left-[38%]" delay="3s" 
          />

          {/* Top Right Card */}
          <ReviewCard 
            rating={5} time="5 days ago" text="Thank you very much" name="Sarah" 
            className="absolute top-[20%] right-[3%]" delay="4s" 
          />

          {/* Bottom Right Card */}
          <ReviewCard 
            rating={5} time="5 days ago" text="Very helpful for putting together a modern cv" name="Anonymous" 
            className="absolute top-[48%] right-[2%]" delay="5s" 
          />

          {/* Reviews.io Link Bottom Center */}
          <div 
            className="absolute bottom-[2%] left-[36%] bg-white/95 text-center py-5 px-10 rounded-[12px] border border-white/60 shadow-[0_12px_40px_rgba(0,0,0,0.08)] z-10 backface-hidden transform-gpu"
            style={{ animation: `float-card 9s ease-in-out infinite`, animationDelay: '1.5s' }}
          >
            <p className="text-[#4B5563] text-[15px] font-medium">Read reviews or leave yours at:</p>
            <a href="#" className="text-[#5F4DC7] font-bold mt-1 inline-flex items-center gap-1 hover:underline">
              Reviews.io 
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            </a>
          </div>

        </div>
      </div>
    </section>
  );
}
