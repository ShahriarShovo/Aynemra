"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type AuthLayoutProps = {
  children: React.ReactNode;
};

const signupFeatures = [
  {
    title: "ATS-Optimized Templates",
    desc: "Build resumes designed for applicant tracking systems.",
  },
  {
    title: "Easy Resume Builder",
    desc: "Create and customize your resume without formatting struggles.",
  },
  {
    title: "Professional PDF Export",
    desc: "Download a polished resume whenever you need it.",
  },
];

function BrandLogo({ mobile = false }: { mobile?: boolean }) {
  return (
    <Link
      href="/"
      className={`relative z-10 flex w-fit items-center gap-2.5 font-extrabold tracking-tight no-underline transition-opacity hover:opacity-80 ${
        mobile
          ? "text-xl text-brand-charcoal lg:hidden"
          : "text-2xl text-white"
      }`}
    >
      <svg
        width={mobile ? "25" : "32"}
        height={mobile ? "25" : "32"}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="text-brand-green"
        aria-hidden="true"
      >
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
      <span>
        Aynem<span className="text-brand-purple">ra</span>
      </span>
    </Link>
  );
}

function CheckIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function ResumePreview() {
  return (
    <div
      className="auth-preview-stage relative mx-auto mt-12 w-full max-w-md select-none lg:mx-0"
      aria-label="Animated example of a professional resume"
      onCopy={(event) => event.preventDefault()}
      onCut={(event) => event.preventDefault()}
      onContextMenu={(event) => event.preventDefault()}
    >
      {/* Decorative layers behind the resume */}
      <div
        aria-hidden="true"
        className="auth-layer auth-layer-back absolute inset-x-9 -top-5 h-full rounded-[26px] border border-white/15 bg-gradient-to-br from-violet-400/30 to-fuchsia-500/10 shadow-2xl"
      />
      <div
        aria-hidden="true"
        className="auth-layer auth-layer-middle absolute inset-x-4 -top-2 h-full rounded-[26px] border border-white/20 bg-white/10 shadow-xl backdrop-blur-sm"
      />

      {/* Main resume sheet */}
      <div className="auth-resume-card group relative z-10 overflow-hidden rounded-[24px] border border-white/70 bg-[#FCFDFE] p-5 text-gray-800 shadow-[0_28px_80px_-25px_rgba(0,0,0,0.65)] sm:p-6">
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400" />

        <div className="flex items-center justify-between gap-3 border-b border-gray-200 pb-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="auth-avatar flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D8EEE8] to-[#B7DBD1] text-sm font-extrabold text-[#285E55] shadow-inner">
              AJ
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-extrabold tracking-tight text-gray-950">
                Alex Johnson
              </div>
              <div className="mt-0.5 text-[10px] font-medium text-gray-500">
                Product Designer
              </div>
            </div>
          </div>

          <div className="shrink-0 rounded-lg border border-emerald-100 bg-emerald-50 px-2.5 py-1.5 text-[8px] font-extrabold tracking-[0.13em] text-emerald-700 sm:text-[9px]">
            PROFESSIONAL CV
          </div>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)_102px] gap-4 pt-5 sm:gap-5">
          <div className="min-w-0 space-y-4">
            <section>
              <div className="mb-2 flex items-center gap-2">
                <span className="text-[9px] font-extrabold tracking-[0.2em] text-emerald-700">
                  PROFILE
                </span>
                <span className="h-px flex-1 bg-emerald-100" />
                <span className="auth-live-dot h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </div>
              <p className="space-y-1 text-[9px] leading-[1.7] text-gray-600 sm:text-[10px]">
                <span className="auth-fill-text auth-fill-delay-1 block">
                  Product designer focused on thoughtful,
                </span>
                <span className="auth-fill-text auth-fill-delay-2 block">
                  user-friendly digital experiences.
                </span>
                <span className="auth-fill-text auth-fill-delay-3 block font-semibold text-gray-700">
                  Turning complex ideas into simple solutions.
                </span>
              </p>
            </section>

            <section>
              <div className="mb-2 flex items-center gap-2">
                <span className="text-[9px] font-extrabold tracking-[0.2em] text-gray-400">
                  EXPERIENCE
                </span>
                <span className="h-px flex-1 bg-gray-100" />
              </div>
              <div className="text-[10px] font-bold text-gray-800">
                Senior Product Designer
              </div>
              <div className="mt-1 text-[8px] text-gray-400">
                Northstar Studio · 2022 — Present
              </div>
              <div className="mt-2 space-y-1.5">
                <span className="auth-progress-line block h-1.5 w-[96%] rounded-full bg-gray-100" />
                <span className="auth-progress-line auth-progress-delay-1 block h-1.5 w-[83%] rounded-full bg-gray-100" />
                <span className="auth-progress-line auth-progress-delay-2 block h-1.5 w-[72%] rounded-full bg-gray-100" />
              </div>
            </section>

            <section>
              <div className="mb-2 flex items-center gap-2">
                <span className="text-[9px] font-extrabold tracking-[0.2em] text-gray-400">
                  EDUCATION
                </span>
                <span className="h-px flex-1 bg-gray-100" />
              </div>
              <div className="text-[9px] font-semibold text-gray-700">
                B.Des. · Interaction Design
              </div>
              <span className="auth-progress-line auth-progress-delay-2 mt-2 block h-1.5 w-[78%] rounded-full bg-gray-100" />
            </section>
          </div>

          <aside className="space-y-4 border-l border-gray-100 pl-3.5">
            <section>
              <div className="mb-2 text-[9px] font-extrabold tracking-[0.2em] text-gray-400">
                SKILLS
              </div>
              <div className="flex flex-wrap gap-1.5">
                {["UI/UX", "Figma", "Research", "Design"].map(
                  (skill, index) => (
                    <span
                      key={skill}
                      style={{ animationDelay: `${0.8 + index * 0.15}s` }}
                      className="auth-skill-chip rounded-md border border-[#DDEDE8] bg-[#EFF8F5] px-1.5 py-1 text-[7px] font-semibold text-[#28675A]"
                    >
                      {skill}
                    </span>
                  ),
                )}
              </div>
            </section>

            <section>
              <div className="mb-2 text-[9px] font-extrabold tracking-[0.2em] text-gray-400">
                CONTACT
              </div>
              <div className="space-y-2 text-[8px] text-gray-500">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  alex@email.com
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  New York, USA
                </div>
              </div>
            </section>

            <section>
              <div className="mb-2 text-[9px] font-extrabold tracking-[0.2em] text-gray-400">
                TOOLS
              </div>
              <div className="space-y-1.5">
                <span className="auth-progress-line block h-1.5 w-full rounded-full bg-gray-100" />
                <span className="auth-progress-line auth-progress-delay-1 block h-1.5 w-[78%] rounded-full bg-gray-100" />
              </div>
            </section>
          </aside>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-3">
          <span className="text-[8px] font-semibold tracking-wide text-gray-400">
            DESIGNED TO MAKE AN IMPRESSION
          </span>
          <span className="flex items-center gap-1 text-[8px] font-bold text-emerald-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            LIVE PREVIEW
          </span>
        </div>
      </div>

      {/* Floating status cards */}
      <div className="auth-float-badge absolute -right-3 bottom-9 z-20 flex items-center gap-2.5 rounded-2xl border border-gray-100 bg-white p-3 shadow-[0_16px_40px_-15px_rgba(0,0,0,0.35)] sm:-right-5 sm:gap-3 sm:p-3.5">
        <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50">
          <svg className="h-10 w-10 -rotate-90" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="16" fill="none" stroke="#D8F0E6" strokeWidth="3" />
            <circle
              className="auth-score-ring"
              cx="20"
              cy="20"
              r="16"
              fill="none"
              stroke="#169B72"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="100.5"
              strokeDashoffset="2"
            />
          </svg>
          <span className="absolute text-[10px] font-extrabold text-gray-800">98</span>
        </div>
        <div>
          <div className="text-[10px] font-extrabold text-gray-900">ATS Friendly</div>
          <div className="mt-0.5 text-[9px] text-gray-500">Resume ready</div>
        </div>
      </div>

      <div className="auth-float-mini absolute -left-3 top-7 z-20 flex items-center gap-2 rounded-xl border border-white/70 bg-white/95 px-3 py-2 shadow-xl sm:-left-6">
        <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
          <svg
  width="14"
  height="14"
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  strokeWidth="2"
  strokeLinecap="round"
  strokeLinejoin="round"
  aria-hidden="true"
>
  <path d="m15 4 5 5" />
  <path d="M13.5 5.5 18.5 10.5" />
  <path d="m4 20 12-12" />
  <path d="m5 5 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z" />
  <path d="m19 14 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z" />
</svg>
        </span>
        <span className="text-[9px] font-bold text-gray-700">Instant polish</span>
      </div>
    </div>
  );
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  const pathname = usePathname();

  const isSignup = pathname === "/signup";
  const isForgot = pathname === "/forgot-password";
  const isLogin = !isSignup && !isForgot;

  return (
    <div className="min-h-screen w-full overflow-hidden bg-white font-sans lg:flex">
      {/* LEFT SIDE */}
      <section
        className={`relative hidden min-h-screen overflow-hidden px-12 py-10 text-white lg:flex lg:w-1/2 lg:flex-col lg:justify-between xl:px-16 ${
          isSignup
            ? "bg-[#0F172A]"
            : isForgot
              ? "bg-[#134E4A]"
              : "bg-[#171923]"
        }`}
        onCopy={(event) => event.preventDefault()}
        onCut={(event) => event.preventDefault()}
        onContextMenu={(event) => event.preventDefault()}
      >
        {/* Animated background decoration */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div className="auth-orb auth-orb-one absolute -left-32 -top-32 h-[500px] w-[500px] rounded-full bg-brand-purple/20 blur-[120px]" />
          <div className="auth-orb auth-orb-two absolute -bottom-40 -right-32 h-[550px] w-[550px] rounded-full bg-brand-green/20 blur-[130px]" />
          <div
            className="absolute inset-0 opacity-[0.035]"
            style={{
              backgroundImage:
                "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
            }}
          />
        </div>

        <BrandLogo />

        {/* Main Content */}
        <div className="relative z-10 my-auto w-full max-w-lg py-12">
          {isLogin && (
            <div className="auth-copy-enter">
              <h1 className="mb-5 text-4xl font-bold leading-[1.15] tracking-tight xl:text-5xl">
                Build a resume
                <br />
                that will <span className="auth-gradient-text">opens doors.</span>
              </h1>
              <ResumePreview />
            </div>
          )}

          {isSignup && (
            <div className="auth-copy-enter">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-400/20 bg-blue-400/10 px-3.5 py-2">
                <span className="auth-live-dot h-2 w-2 rounded-full bg-blue-400" />
                <span className="text-xs font-semibold tracking-wide text-blue-300">
                  START BUILDING YOUR FUTURE
                </span>
              </div>

              <h1 className="mb-5 text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
                Unlock your
                <br />
                <span className="text-blue-400">career potential.</span>
              </h1>

              <p className="mb-9 text-base leading-relaxed text-gray-400 xl:text-lg">
                Create a standout resume with professional templates and simple
                tools designed to move your career forward.
              </p>

              <div className="space-y-4">
                {signupFeatures.map((feature, index) => (
                  <div
                    key={feature.title}
                    className="auth-feature-row flex items-start gap-4 rounded-2xl border border-white/[0.06] px-3 py-3 transition duration-300 hover:translate-x-1 hover:border-white/15 hover:bg-white/[0.04]"
                    style={{ animationDelay: `${index * 120}ms` }}
                  >
                    <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-400">
                      <CheckIcon />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {feature.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-gray-400">
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isForgot && (
            <div className="auth-copy-enter">
              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-3.5 py-2">
                <span className="auth-live-dot h-2 w-2 rounded-full bg-teal-400" />
                <span className="text-xs font-semibold tracking-wide text-teal-300">
                  ACCOUNT RECOVERY
                </span>
              </div>

              <h1 className="mb-5 text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
                Secure your
                <br />
                <span className="text-teal-400">account.</span>
              </h1>

              <p className="mb-9 max-w-sm text-base leading-relaxed text-teal-100/70 xl:text-lg">
                Get back to building your career. We&apos;ll help you recover
                your access safely and quickly.
              </p>

              <div className="flex items-start gap-4 rounded-2xl border border-teal-400/15 bg-white/[0.04] p-5 transition duration-300 hover:border-teal-300/30 hover:bg-white/[0.07]">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-400/10 text-teal-400">
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="11" width="18" height="11" rx="2" />
                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                  </svg>
                </div>
                <div>
                  <h3 className="mb-1 text-sm font-semibold text-white">
                    Your privacy matters
                  </h3>
                  <p className="text-xs leading-relaxed text-teal-100/60">
                    Your account information is protected. We help you regain
                    access securely.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* RIGHT SIDE - Existing auth form */}
      <main className="relative flex min-h-screen w-full items-center justify-center bg-white px-6 py-24 sm:px-12 lg:w-1/2 lg:px-16 xl:px-24">
        <div className="absolute left-7 top-7">
          <BrandLogo mobile />
        </div>
        <div className="mt-8 w-full max-w-md lg:mt-0">{children}</div>
      </main>

      {/* Component-level animation styles */}
      <style jsx global>{`
        .auth-preview-stage {
          perspective: 1400px;
          isolation: isolate;
        }

        .auth-layer {
          transform-style: preserve-3d;
          pointer-events: none;
        }

        .auth-layer-back {
          animation: auth-layer-float 7s ease-in-out infinite;
          transform: rotate(-5deg) translateY(0);
        }

        .auth-layer-middle {
          animation: auth-layer-float-reverse 8s ease-in-out infinite;
          transform: rotate(3deg) translateY(0);
        }

        .auth-resume-card {
          transform-origin: center bottom;
          animation: auth-card-enter 900ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
          transition:
            transform 500ms cubic-bezier(0.2, 0.8, 0.2, 1),
            box-shadow 500ms ease;
          will-change: transform;
        }

        .auth-preview-stage:hover .auth-resume-card {
          transform: translateY(-7px) rotateX(2deg) rotateY(-1deg);
          box-shadow: 0 38px 90px -25px rgba(0, 0, 0, 0.72);
        }

        .auth-fill-text {
          width: fit-content;
          max-width: 100%;
          overflow: hidden;
          clip-path: inset(0 100% 0 0);
          animation: auth-text-reveal 1.45s steps(38, end) forwards;
        }

        .auth-fill-delay-1 { animation-delay: 450ms; }
        .auth-fill-delay-2 { animation-delay: 1.05s; }
        .auth-fill-delay-3 { animation-delay: 1.65s; }

        .auth-progress-line {
          transform: scaleX(0);
          transform-origin: left center;
          animation: auth-progress-fill 1.1s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }

        .auth-progress-delay-1 { animation-delay: 500ms; }
        .auth-progress-delay-2 { animation-delay: 700ms; }

        .auth-skill-chip {
          opacity: 0;
          transform: translateY(7px) scale(0.94);
          animation: auth-chip-enter 500ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }

        .auth-float-badge {
          animation: auth-badge-float 5s ease-in-out infinite;
          transition: transform 300ms ease;
        }

        .auth-preview-stage:hover .auth-float-badge {
          transform: translateY(-5px) rotate(1deg);
        }

        .auth-float-mini {
          animation: auth-mini-float 6s ease-in-out infinite;
        }

        .auth-score-ring {
          animation: auth-ring-draw 1.8s 700ms ease-out both;
        }

        .auth-avatar {
          animation: auth-avatar-glow 4s ease-in-out infinite;
        }

        .auth-live-dot {
          animation: auth-dot-pulse 2s ease-in-out infinite;
        }

        .auth-orb-one { animation: auth-orb-drift 16s ease-in-out infinite alternate; }
        .auth-orb-two { animation: auth-orb-drift 19s ease-in-out infinite alternate-reverse; }

        .auth-gradient-text {
          background: linear-gradient(100deg, #4ade80, #a7f3d0, #4ade80);
          background-size: 200% auto;
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
          animation: auth-gradient-shift 5s linear infinite;
        }

        .auth-copy-enter {
          animation: auth-copy-enter 700ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
        }

        .auth-feature-row {
          opacity: 0;
          animation: auth-feature-enter 600ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }

        @keyframes auth-card-enter {
          from { opacity: 0; transform: translateY(24px) rotateX(8deg) scale(0.97); }
          to { opacity: 1; transform: translateY(0) rotateX(0) scale(1); }
        }

        @keyframes auth-layer-float {
          0%, 100% { transform: rotate(-5deg) translate3d(0, 0, 0); }
          50% { transform: rotate(-2deg) translate3d(0, -10px, 0); }
        }

        @keyframes auth-layer-float-reverse {
          0%, 100% { transform: rotate(3deg) translate3d(0, 0, 0); }
          50% { transform: rotate(5deg) translate3d(0, -7px, 0); }
        }

        @keyframes auth-text-reveal {
          from { clip-path: inset(0 100% 0 0); }
          to { clip-path: inset(0 0 0 0); }
        }

        @keyframes auth-progress-fill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }

        @keyframes auth-chip-enter {
          to { opacity: 1; transform: translateY(0) scale(1); }
        }

        @keyframes auth-badge-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-9px); }
        }

        @keyframes auth-mini-float {
          0%, 100% { transform: translateY(0) rotate(0); }
          50% { transform: translateY(7px) rotate(-2deg); }
        }

        @keyframes auth-ring-draw {
          from { stroke-dashoffset: 100.5; }
          to { stroke-dashoffset: 2; }
        }

        @keyframes auth-avatar-glow {
          0%, 100% { box-shadow: 0 0 0 0 rgba(22, 155, 114, 0); }
          50% { box-shadow: 0 0 0 5px rgba(22, 155, 114, 0.08); }
        }

        @keyframes auth-dot-pulse {
          0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.35); }
          50% { opacity: 0.75; box-shadow: 0 0 0 5px rgba(52, 211, 153, 0); }
        }

        @keyframes auth-orb-drift {
          from { transform: translate3d(-12px, 8px, 0) scale(0.96); }
          to { transform: translate3d(22px, -18px, 0) scale(1.06); }
        }

        @keyframes auth-gradient-shift {
          to { background-position: 200% center; }
        }

        @keyframes auth-copy-enter {
          from { opacity: 0; transform: translateX(-14px); }
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes auth-feature-enter {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (prefers-reduced-motion: reduce) {
          .auth-layer,
          .auth-resume-card,
          .auth-fill-text,
          .auth-progress-line,
          .auth-skill-chip,
          .auth-float-badge,
          .auth-float-mini,
          .auth-score-ring,
          .auth-avatar,
          .auth-live-dot,
          .auth-orb,
          .auth-gradient-text,
          .auth-copy-enter,
          .auth-feature-row {
            animation: none !important;
            transition: none !important;
            opacity: 1 !important;
            clip-path: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  );
}
