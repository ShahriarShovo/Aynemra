
"use client";
import Image from "next/image";

export default function HowItWorks() {
  return (
    <section className="py-12 sm:py-16 px-4 sm:px-8 bg-white" id="how-it-works">
      <style>{`
        @keyframes grid-scale {
          0% { transform: scale(1); }
          40% { transform: scale(1.15); }
          50% { transform: scale(1.15); }
          90% { transform: scale(1); }
          100% { transform: scale(1); }
        }

        .animate-grid-scale {
          animation: grid-scale 8s infinite ease-in-out;
        }

        @keyframes container-zoom {
          0%, 100% {
            transform: scale(0.98);
          }
          50% {
            transform: scale(1.02);
          }
        }

        .animate-container-zoom {
          animation: container-zoom 10s ease-in-out infinite;
          transform-origin: center;
          will-change: transform;
        }

        @media (prefers-reduced-motion: reduce) {
          .animate-container-zoom,
          .animate-grid-scale {
            animation: none;
          }
        }
      `}</style>

      <div className="max-w-7xl mx-auto">

        {/* Title Bar */}
        <div className="mb-12 sm:mb-14">
          <div className="bg-[#F8FAFC] rounded-[24px] py-7 sm:py-8 px-4 text-center shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
            <h2 className="text-[clamp(1.75rem,3.5vw,2.25rem)] font-extrabold text-[#1F2937] font-heading tracking-tight">
              How Aynemra helps the modern job seeker?
            </h2>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">

          {/* Left Side: Image & Backgrounds */}
          <div className="relative w-full flex items-center justify-center pt-2 lg:pt-0">

            {/* Colored shaped gradient backside */}
            <div
              className="absolute left-[-15%] top-[15%] w-[65%] aspect-square rounded-full pointer-events-none z-0 opacity-80"
              style={{
                background: "radial-gradient(50% 50% at 50% 50%, #D6E4FF 0%, #D8E5F8 60%, transparent 100%)"
              }}
            />

            {/* Animating grid lines with dots */}
            <div className="absolute left-[-15%] sm:left-[-10%] top-[0%] w-[50%] h-[100%] z-0 pointer-events-none">
              <div
                className="w-full h-full animate-grid-scale origin-center opacity-100 transform-gpu will-change-transform"
                style={{
                  backgroundImage: "radial-gradient(circle, #BFD1FA 2px, transparent 2px)",
                  backgroundSize: "32px 32px",
                  WebkitMaskImage: "radial-gradient(ellipse at center, black 50%, transparent 80%)",
                  maskImage: "radial-gradient(ellipse at center, black 50%, transparent 80%)"
                }}
              />
            </div>

            {/* Main Image */}
            <div className="relative z-10 w-[90%] lg:w-[90%] ml-auto rounded-[20px] shadow-sm bg-[#F5F7FB]/50 animate-container-zoom">
              <Image
                src="/landing_page/support_sections/how-enhcv-helps.png"
                alt="How Aynemra helps"
                width={800}
                height={600}
                className="w-full h-auto object-cover rounded-[20px]"
                unoptimized
              />
            </div>

          </div>

          {/* Right Side: Text Content */}
          <div className="flex flex-col justify-center w-full lg:max-w-[500px] xl:max-w-[550px] lg:pl-6 xl:pl-8">
            <h3 className="text-[28px] lg:text-[32px] font-bold text-[#374151] leading-[1.2] mb-4 tracking-tight">
              Build your resume intuitively
            </h3>

            <p className="text-[#4B5563] text-[15px] leading-relaxed mb-6">
              Our professional editor puts you in control. Add, reorder, and format sections with ease. No more wrestling with word processors—just clean, responsive tools that adapt to your content and ensure a perfect layout every time.
            </p>

            <ul className="space-y-3">
              {[
                "Focus on your content while our smart layouts handle all the formatting and spacing automatically.",
                "Instantly switch between templates to see which design best showcases your unique career path.",
                "Ensure perfect readability with our curated combinations of professional typography and colors.",
                "Export pixel-perfect PDFs that look great on screen and parse cleanly in ATS systems."
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-[#4B5563] text-[15px] leading-normal">
                  <div className="mt-[4px] flex-shrink-0 w-[18px] h-[18px] rounded-full bg-brand-blue flex items-center justify-center text-white">
                    <svg
                      className="w-[10px] h-[10px]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      viewBox="0 0 24 24"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>

        </div>

        {/* Content Grid 2 (Alternating: Text Left, Image Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center mt-16 sm:mt-20">

          {/* Left Side: Text Content */}
          <div className="flex flex-col justify-center w-full lg:max-w-[500px] xl:max-w-[550px] lg:pr-6 xl:pr-8 order-2 lg:order-1">
            <h3 className="text-[28px] lg:text-[32px] font-medium text-[#374151] leading-[1.2] mb-4 tracking-tight">
              Choose from 20+ professional resume sections
            </h3>

            <p className="text-[#4B5563] text-[15px] leading-relaxed mb-6">
              Build out every part of your experience with the sections recruiters expect, with clear headings and consistent spacing.
            </p>

            <ul className="space-y-3">
              {[
                "Professional sections cover Experience, Skills, Summary, and Education.",
                "Personal sections add Strengths, Quotes, Books, Interests, and My Time.",
                "Additional sections include Certifications, Awards, Achievements, Languages, and Projects."
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3 text-[#4B5563] text-[15px] leading-normal">
                  <div className="mt-[4px] flex-shrink-0 w-[18px] h-[18px] rounded-full bg-brand-blue flex items-center justify-center text-white">
                    <svg
                      className="w-[10px] h-[10px]"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      viewBox="0 0 24 24"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Right Side: Image & Backgrounds */}
          <div className="relative w-full flex items-center justify-center pt-8 lg:pt-0 order-1 lg:order-2">

            {/* Colored shaped gradient backside (flipped to right) */}
            <div
              className="absolute right-[-15%] top-[15%] w-[65%] aspect-square rounded-full pointer-events-none z-0 opacity-80"
              style={{
                background: "radial-gradient(50% 50% at 50% 50%, #D6E4FF 0%, #D8E5F8 60%, transparent 100%)"
              }}
            />

            {/* Animating grid lines with dots (flipped to right) */}
            <div className="absolute right-[-15%] sm:right-[-10%] top-[0%] w-[50%] h-[100%] z-0 pointer-events-none">
              <div
                className="w-full h-full animate-grid-scale origin-center opacity-100 transform-gpu will-change-transform"
                style={{
                  backgroundImage: "radial-gradient(circle, #BFD1FA 2px, transparent 2px)",
                  backgroundSize: "32px 32px",
                  WebkitMaskImage: "radial-gradient(ellipse at center, black 50%, transparent 80%)",
                  maskImage: "radial-gradient(ellipse at center, black 50%, transparent 80%)"
                }}
              />
            </div>

            {/* Main Image (aligned left inside right column) */}
            <div className="relative z-10 w-[90%] lg:w-[90%] mr-auto rounded-[20px] shadow-sm bg-[#F5F7FB]/50 animate-container-zoom">
              <Image
                src="/landing_page/support_sections/choose-resume.png"
                alt="Choose resume sections"
                width={800}
                height={600}
                className="w-full h-auto object-cover rounded-[20px]"
                unoptimized
              />
            </div>

          </div>

        </div>
      </div>
    </section>
  );
}
