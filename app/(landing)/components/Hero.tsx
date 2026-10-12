"use client";
import React, { useState, useEffect, useRef } from "react";

// Inline Professional SVG Icons (NO Keyboard Emojis)
const TrustStar = () => (
  <svg viewBox="0 0 20 20" className="w-4 h-4 fill-emerald-500">
    <path d="M10 1l2.39 4.84L17.82 7l-3.91 3.81.92 5.38L10 13.47l-4.83 2.72.92-5.38L2.18 7l5.43-.79L10 1z" />
  </svg>
);

const ChatBubbleIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-purple">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const CheckIcon = ({ className = "w-3.5 h-3.5" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

const SparklesIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
  </svg>
);

const ZapIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
);

const BulbIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
    <path d="M9 18h6" />
    <path d="M10 22h4" />
  </svg>
);

const AlertIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="5" y1="12" x2="19" y2="12" />
    <polyline points="12 5 19 12 12 19" />
  </svg>
);

const slides = [
  {
    id: "colors-bg",
    name: "Erin Schaefer",
    role: "Principal Project Manager",
    badge: "HIRED",
    badgeBg: "bg-emerald-100 text-brand-green border-emerald-300",
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=150&q=80",
    accentColor: "#007C52",
    summary: "Senior PMP-certified project manager with 10+ years delivering $10M+ enterprise SaaS initiatives.",
    experience: "Senior IT Project Manager at GlobalTech (2020 – Present). Managed 18 cross-functional engineers.",
    type: "colors",
  },
  {
    id: "fonts-spacing",
    name: "Emma Smith",
    role: "Chief Experience Officer",
    badge: "ATS 98%",
    badgeBg: "bg-purple-100 text-brand-purple border-purple-300",
    avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&q=80",
    accentColor: "#5F4DC7",
    summary: "Executive leader specializing in customer journey mapping and digital transformation across Fintech.",
    experience: "Chief Experience Officer at NextGen Financial (2019 – Present). Scaled NPU by 140%.",
    type: "fonts",
  },
  {
    id: "templates",
    name: "Ethan Smith",
    role: "Director of Product Management",
    badge: "PRO TEMPLATES",
    badgeBg: "bg-blue-100 text-blue-600 border-blue-300",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80",
    accentColor: "#2563EB",
    summary: "Product executive with track record of scaling consumer apps from zero to 5M DAU.",
    experience: "Director of Product at CloudScale Inc. Led 4 PM teams through Series C acquisition.",
    type: "templates",
  },
  {
    id: "ats-check",
    name: "Julian Rivera",
    role: "Staff Software Architect",
    badge: "PASSED ATS",
    badgeBg: "bg-emerald-100 text-brand-green border-emerald-300",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=150&q=80",
    accentColor: "#2DC08D",
    summary: "Distributed systems architect with expertise in Kubernetes, Go, and high-throughput microservices.",
    experience: "Staff Engineer at DataScale (2021 – Present). Reduced API latency by 42ms.",
    type: "ats",
  },
];

function CardStack({ current }: { current: typeof slides[0] }) {
  return (
    <>
      {/* ── CARD 1: BACKMOST LAYER (ROTATED ~-12deg LEFT) ── */}
      <div
        className="absolute top-4 left-0 w-[310px] sm:w-[330px] h-[430px] bg-white rounded-2xl border border-gray-200 shadow-md p-5 text-left transform -rotate-12 origin-bottom-left pointer-events-none opacity-70"
        style={{ zIndex: 10, backfaceVisibility: "hidden" }}
      >
        {current.type === "colors" && (
          <div className="space-y-4 pt-2 text-xs">
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider font-heading">
              BACKGROUNDS
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="h-16 rounded-lg bg-emerald-50 border-2 border-brand-green flex flex-col items-center justify-center text-brand-green font-bold text-xs p-2">
                <span>Pattern 1</span>
                <span className="text-[10px] flex items-center gap-1"><CheckIcon /> Selected</span>
              </div>
              <div className="h-16 rounded-lg bg-gray-50 border border-gray-200 p-2 text-gray-400 text-[10px]">
                Pattern 2
              </div>
            </div>
          </div>
        )}

        {current.type === "fonts" && (
          <div className="space-y-3 pt-2 text-xs">
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider font-heading">
              TYPOGRAPHY
            </div>
            <div className="space-y-1.5 font-heading">
              <div className="p-2 bg-emerald-50 text-brand-green rounded border border-emerald-200 font-bold">
                Rubik — Modern
              </div>
              <div className="p-2 bg-gray-50 text-gray-700 rounded border border-gray-200">
                Lato — Classic
              </div>
            </div>
          </div>
        )}

        {current.type === "templates" && (
          <div className="space-y-3 pt-2 text-xs">
            <div className="text-xs font-bold text-blue-600 uppercase tracking-wider font-heading flex items-center gap-1">
              <SparklesIcon className="w-3.5 h-3.5" /> PRO TEMPLATES
            </div>
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200 text-blue-800 space-y-1">
              <div className="font-bold">Premium Designs</div>
              <p className="text-[11px] text-blue-700">
                Stand out with recruiter-approved layouts.
              </p>
            </div>
          </div>
        )}

        {current.type === "ats" && (
          <div className="space-y-3 pt-2 text-xs">
            <div className="text-xs font-bold text-emerald-600 uppercase tracking-wider font-heading">
              ATS SCANNER
            </div>
            <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-900 space-y-1">
              <div className="font-bold flex items-center gap-1"><CheckIcon /> 98% Compatibility</div>
              <p className="text-[11px]">Validated against Workday & Lever.</p>
            </div>
          </div>
        )}
      </div>

      {/* ── CARD 2: MIDDLE LAYER (ROTATED ~-6deg LEFT) ── */}
      <div
        className="absolute top-2 left-6 sm:left-10 w-[320px] sm:w-[350px] h-[450px] bg-white rounded-2xl border border-gray-200 shadow-lg p-6 text-left transform -rotate-6 origin-bottom-left overflow-hidden"
        style={{ zIndex: 20, backfaceVisibility: "hidden" }}
      >
        {/* Top Accent Line */}
        <div
          className="absolute top-0 left-0 right-0 h-2 transition-colors duration-500"
          style={{ backgroundColor: current.accentColor }}
        />

        {/* Avatar Photo Floating Badge */}
        <div className="absolute top-3 right-4 flex items-center gap-2">
          <div className="w-11 h-11 rounded-full border-2 border-white shadow-md overflow-hidden bg-gray-200">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.avatarUrl}
              alt={current.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Main Resume Details */}
        <div className="pt-3 border-b border-gray-100 pb-3">
          <h2 className="text-lg font-bold text-brand-charcoal font-heading">
            {current.name}
          </h2>
          <p className="text-xs font-semibold text-brand-purple">
            {current.role}
          </p>
          <p className="text-[11px] text-gray-500 mt-1.5 leading-relaxed max-w-xs">
            {current.summary}
          </p>
        </div>

        {/* Experience */}
        <div className="space-y-2 py-3">
          <h3 className="text-[11px] font-bold text-brand-charcoal uppercase tracking-wider font-heading border-b border-gray-100 pb-1">
            Work Experience
          </h3>
          <p className="text-[11px] text-gray-700 leading-snug">
            {current.experience}
          </p>
          <ul className="list-disc list-inside text-[10px] text-gray-500 space-y-0.5 pt-1">
            <li>Led cross-functional teams delivering 99.9% uptime.</li>
            <li>Reduced AWS deployment costs by $140k/yr.</li>
          </ul>
        </div>
      </div>

      {/* ── CARD 3: FOREGROUND LAYER (STRAIGHT 0deg) ── */}
      <div
        className="absolute top-8 right-0 sm:-right-2 w-[240px] sm:w-[275px] bg-white rounded-2xl border border-gray-200/90 shadow-[0_20px_50px_rgba(0,0,0,0.15)] p-5 text-left transform rotate-0 z-30"
        style={{ backfaceVisibility: "hidden" }}
      >
        {/* Floating Tool Controls */}
        {current.type === "colors" && (
          <div className="space-y-4">
            <div className="flex justify-between items-center border-b border-gray-100 pb-2">
              <span className="text-xs font-bold text-brand-charcoal font-heading uppercase tracking-wider">
                COLORS
              </span>
              <span className="text-[10px] font-bold text-brand-green bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1">
                <CheckIcon className="w-3 h-3" /> Active
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              <span className="w-8 h-8 rounded-full bg-blue-600 cursor-pointer shadow-xs" />
              <span className="w-8 h-8 rounded-full bg-brand-green ring-2 ring-brand-green ring-offset-2 cursor-pointer shadow-xs" />
              <span className="w-8 h-8 rounded-full bg-amber-600 cursor-pointer shadow-xs" />
              <span className="w-8 h-8 rounded-full bg-brand-purple cursor-pointer shadow-xs" />
              <span className="w-8 h-8 rounded-full bg-rose-600 cursor-pointer shadow-xs" />
              <span className="w-8 h-8 rounded-full bg-indigo-600 cursor-pointer shadow-xs" />
              <span className="w-8 h-8 rounded-full bg-teal-600 cursor-pointer shadow-xs" />
              <span className="w-8 h-8 rounded-full bg-slate-800 cursor-pointer shadow-xs" />
            </div>

            <button className="w-full bg-brand-purple hover:bg-brand-purple-dark text-white text-xs font-bold py-2 rounded-md transition shadow-xs">
              Use Custom Color
            </button>
          </div>
        )}

        {current.type === "fonts" && (
          <div className="space-y-3">
            <div className="text-xs font-bold text-brand-charcoal font-heading uppercase tracking-wider border-b border-gray-100 pb-2">
              LAYOUT SLIDERS
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between text-[11px] font-bold text-brand-charcoal mb-1">
                  <span>PAGE MARGINS: 1</span>
                  <span className="text-brand-green">Wide</span>
                </div>
                <input
                  type="range"
                  readOnly
                  value={45}
                  className="w-full accent-brand-green h-1.5 bg-gray-200 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] font-bold text-brand-charcoal mb-1">
                  <span>SECTION SPACING: 3</span>
                  <span className="text-brand-purple">Compact</span>
                </div>
                <input
                  type="range"
                  readOnly
                  value={70}
                  className="w-full accent-brand-purple h-1.5 bg-gray-200 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {current.type === "templates" && (
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-blue-600 font-heading border-b border-gray-100 pb-2">
              <SparklesIcon className="w-4 h-4 text-blue-600" />
              <span>TEMPLATE SELECTOR</span>
            </div>

            <div className="space-y-2">
              <div className="text-xs bg-blue-50 text-blue-600 font-bold p-2.5 rounded-md border border-blue-200 flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-1.5"><ZapIcon /> Change Theme</span>
                <ArrowRightIcon />
              </div>
              <div className="text-xs bg-gray-50 text-gray-700 font-semibold p-2.5 rounded-md border border-gray-200 flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-1.5"><BulbIcon /> Add Custom Sections</span>
                <ArrowRightIcon />
              </div>
            </div>

            <div className="pt-1">
              <button className="w-full text-xs font-bold bg-gray-900 text-white p-2 rounded-md transition hover:bg-gray-800">
                Browse All Templates
              </button>
            </div>
          </div>
        )}

        {current.type === "ats" && (
          <div className="space-y-3">
            <div className="flex justify-between items-center border-b border-gray-100 pb-2">
              <span className="text-xs font-bold text-brand-charcoal font-heading">ATS Compliance</span>
              <span className="bg-brand-green text-white font-extrabold px-2.5 py-0.5 rounded-full text-xs">
                85% Match
              </span>
            </div>

            <div className="space-y-1.5 text-xs">
              <div className="p-2 bg-emerald-50 text-emerald-800 rounded font-semibold text-[11px] flex items-center gap-1.5">
                <CheckIcon className="w-3.5 h-3.5 text-emerald-600" /> Hard Skills: 12/12 Found
              </div>
              <div className="p-2 bg-emerald-50 text-emerald-800 rounded font-semibold text-[11px] flex items-center gap-1.5">
                <CheckIcon className="w-3.5 h-3.5 text-emerald-600" /> Standard Headings OK
              </div>
              <div className="p-2 bg-amber-50 text-amber-900 rounded font-semibold text-[11px] flex items-center gap-1.5">
                <AlertIcon /> Add 2 Action Verbs
              </div>
            </div>
          </div>
        )}

      </div>
    </>
  );
}

// Cubic-bezier(0.4, 0, 0.2, 1) easing calculation for professional 3D flip
function cubicBezier(p1x: number, p1y: number, p2x: number, p2y: number) {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;

  const sampleCurveX = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sampleCurveY = (t: number) => ((ay * t + by) * t + cy) * t;
  const sampleCurveDerivativeX = (t: number) => (3 * ax * t + 2 * bx) * t + cx;

  const solveCurveX = (x: number) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const xEst = sampleCurveX(t) - x;
      if (Math.abs(xEst) < 1e-5) return t;
      const d = sampleCurveDerivativeX(t);
      if (Math.abs(d) < 1e-5) break;
      t -= xEst / d;
    }
    let t0 = 0.0;
    let t1 = 1.0;
    t = x;
    while (t0 < t1) {
      const xEst = sampleCurveX(t);
      if (Math.abs(xEst - x) < 1e-5) return t;
      if (x > xEst) t0 = t;
      else t1 = t;
      t = (t1 + t0) / 2;
    }
    return t;
  };

  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return sampleCurveY(solveCurveX(x));
  };
}

const easeFlip = cubicBezier(0.4, 0, 0.2, 1);

const DRIFT_DURATION = 3800; // ms: slow drift
const FLIP_DURATION = 700;   // ms: 180-deg flip
const TOTAL_CYCLE = DRIFT_DURATION + FLIP_DURATION; // 4500ms
const INACTIVITY_TIMEOUT = 25000; // 25s idle pause

export default function Hero() {
  const [flipCount, setFlipCount] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const flipIndexRef = useRef(0);
  const timeInCycleRef = useRef(0);
  const lastTimeRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const isPausedRef = useRef(false);
  const isUserActiveRef = useRef(true);
  const inactivityTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    lastTimeRef.current = performance.now();

    const animate = (now: number) => {
      if (isPausedRef.current) return;

      const rawDelta = now - lastTimeRef.current;
      // Cap delta at 100ms to guarantee no time warp or sudden fast-forward
      const dt = Math.min(rawDelta, 100);
      lastTimeRef.current = now;

      timeInCycleRef.current += dt;

      let currentAngle: number;
      const baseAngle = flipIndexRef.current * -180;

      if (timeInCycleRef.current < DRIFT_DURATION) {
        // Phase 1: Slow Drift (starts at baseAngle + 12, drifts -24deg to baseAngle - 12)
        const progress = timeInCycleRef.current / DRIFT_DURATION;
        const startAngle = baseAngle + 12;
        currentAngle = startAngle - 24 * progress;
      } else if (timeInCycleRef.current < TOTAL_CYCLE) {
        // Phase 2: Fast Flip (from baseAngle - 12 to (baseAngle - 180) + 12)
        const progress = (timeInCycleRef.current - DRIFT_DURATION) / FLIP_DURATION;
        const eased = easeFlip(progress);
        const endDriftAngle = baseAngle - 12;
        currentAngle = endDriftAngle - 156 * eased;
      } else {
        // Phase 3: Transition to next slide
        timeInCycleRef.current -= TOTAL_CYCLE;
        flipIndexRef.current += 1;
        setFlipCount(flipIndexRef.current);
        const newBaseAngle = flipIndexRef.current * -180;
        currentAngle = newBaseAngle + 12;
      }

      if (containerRef.current) {
        containerRef.current.style.transform = `rotateY(${currentAngle}deg)`;
      }

      rafIdRef.current = requestAnimationFrame(animate);
    };

    const pause = () => {
      isPausedRef.current = true;
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };

    const resume = () => {
      if (document.hidden) {
        return;
      }
      isPausedRef.current = false;
      isUserActiveRef.current = true;
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      lastTimeRef.current = performance.now();
      rafIdRef.current = requestAnimationFrame(animate);
    };

    // User activity tracking
    const resetInactivity = () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      if (!isUserActiveRef.current || isPausedRef.current) {
        isUserActiveRef.current = true;
        resume();
      }
      inactivityTimerRef.current = setTimeout(() => {
        isUserActiveRef.current = false;
        pause();
      }, INACTIVITY_TIMEOUT);
    };

    // Start active immediately on mount
    isPausedRef.current = false;
    isUserActiveRef.current = true;
    lastTimeRef.current = performance.now();
    resetInactivity();
    resume();

    // Event listeners: pause when tab is switched/minimized, resume on return
    const handleVisibilityChange = () => {
      if (document.hidden) {
        pause();
      } else {
        resume();
        resetInactivity();
      }
    };

    const handleFocus = () => {
      resume();
      resetInactivity();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("focus", handleFocus);

    const activityEvents = [
      "mousemove",
      "mousedown",
      "keydown",
      "scroll",
      "touchstart",
      "pointermove",
    ];
    activityEvents.forEach((evt) => {
      window.addEventListener(evt, resetInactivity, { passive: true });
    });

    return () => {
      pause();
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("focus", handleFocus);
      activityEvents.forEach((evt) => {
        window.removeEventListener(evt, resetInactivity);
      });
    };
  }, []);

  // Map flipCount to slide indexes correctly
  const isEven = flipCount % 2 === 0;
  const currentIdx = flipCount % slides.length;
  const nextIdx = (flipCount + 1) % slides.length;

  // Face A always handles Even flipCounts (0, 2, 4...)
  const faceA_current = isEven ? slides[currentIdx] : slides[nextIdx];

  // Face B always handles Odd flipCounts (1, 3, 5...)
  const faceB_current = !isEven ? slides[currentIdx] : slides[nextIdx];

  return (
    <section
      id="hero"
      className="relative pt-28 pb-24 px-4 sm:px-8 overflow-hidden bg-gradient-to-br from-[#FAFBFD] via-[#F3F2FB]/70 to-emerald-50/40"
    >
      {/* Background Soft Dotted Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-30"
        style={{
          backgroundImage: `radial-gradient(#94A3B8 1.5px, transparent 1.5px)`,
          backgroundSize: `24px 24px`,
        }}
      />

      {/* Light Glow Orbs */}
      <div className="absolute w-[500px] h-[500px] -top-24 -left-32 rounded-full bg-purple-200/30 blur-[130px] pointer-events-none" />
      <div className="absolute w-[550px] h-[550px] top-1/4 right-0 rounded-full bg-emerald-200/35 blur-[140px] pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between min-h-[580px]">

        {/* ── LEFT COLUMN: COPY & CTAS (50% Space Allocation) ── */}
        <div className="w-full lg:w-[50%] xl:w-[55%] space-y-6 text-left lg:pl-8 xl:pl-12 lg:pr-12 xl:pr-16">

          <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-wide text-brand-charcoal font-heading leading-[1.12]">
            Land more interviews with Aynemra’s{" "}
            <span className="text-gradient-purple">Resume Builder</span>
          </h1>

          <p className="text-base sm:text-lg text-brand-muted leading-relaxed max-w-xl">
            Create a beautiful, ATS-friendly resume with our intuitive builder. Choose from professional templates, 
            customize your layout, and download a perfect PDF. It&apos;s the best way to make an impression.
          </p>

          <div className="flex items-center gap-4 flex-wrap pt-2">
            <a
              href="#templates"
              className="bg-brand-green hover:bg-brand-green-hover text-white px-7 py-3.5 rounded-md text-base font-bold no-underline transition-all shadow-md hover:shadow-lg inline-flex items-center gap-2"
            >
              Build Your Resume
            </a>
            <a
              href="#templates"
              className="border-2 border-brand-slate text-brand-slate hover:bg-brand-slate hover:text-white px-6 py-3 rounded-md text-base font-bold no-underline transition-all"
            >
              View Templates
            </a>
          </div>

          {/* <div className="flex items-center gap-6 pt-4 text-xs sm:text-sm text-brand-muted flex-wrap border-t border-gray-200/60">
            <div className="flex items-center gap-2">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => <TrustStar key={i} />)}
              </div>
              <span className="font-bold text-brand-charcoal">5,319 Reviews</span>
            </div>

            <div className="flex items-center gap-2">
              <ChatBubbleIcon />
              <span><strong>28,452 users</strong> landed interviews last month</span>
            </div>
          </div> */}

        </div>

        {/* ── RIGHT COLUMN: FULL 360-DEGREE HORIZONTAL FLIP CARD STACK (50% Space Allocation) ── */}
        <div className="w-full lg:w-[50%] xl:w-[45%] relative flex justify-center lg:justify-end items-center py-6 mt-8 lg:mt-12 lg:pl-10 lg:pr-8 xl:pr-12">

          {/* Fan Stack Stage Container with 3D Perspective */}
          <div className="relative w-full max-w-[480px] h-[500px] perspective-1000 flex items-center justify-center">

            {/* FULL 360-DEGREE FLIPPING CONTAINER HOLDING ALL 3 CARDS */}
            <div
              ref={containerRef}
              className="w-full h-full relative pointer-events-none"
              style={{
                transformStyle: "preserve-3d",
                transform: `rotateY(${flipCount * -180 + 12}deg)`,
                willChange: "transform",
              }}
            >

              {/* FRONT FACE (0 degrees) - Handled by Face A */}
              <div
                className="absolute inset-0 w-full h-full flex items-center justify-center"
                style={{ backfaceVisibility: "hidden" }}
              >
                <CardStack current={faceA_current} />
              </div>

              {/* BACK FACE (-180 degrees) - Handled by Face B */}
              <div
                className="absolute inset-0 w-full h-full flex items-center justify-center"
                style={{ backfaceVisibility: "hidden", transform: "rotateY(-180deg)" }}
              >
                <CardStack current={faceB_current} />
              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}
