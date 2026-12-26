export default function CTA() {
  return (
    <section className="py-24 px-4 sm:px-8 bg-[#2D3639] text-white text-center relative overflow-hidden" id="cta">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(14,71,203,0.28),transparent_70%)] pointer-events-none" />

      <div className="relative z-10 max-w-3xl mx-auto space-y-6">
        <h2 className="text-[clamp(2.25rem,4.5vw,3.5rem)] font-extrabold tracking-tight font-heading leading-tight">
          Ready to elevate your <span className="text-[#60A5FA]">career</span>?
        </h2>
        <p className="text-gray-300 text-base sm:text-xl leading-relaxed max-w-xl mx-auto">
          Build a standout, professional resume in minutes. Empower your job search with our intuitive tools and proven templates.
        </p>

        <div className="pt-4">
          <a
            href="#templates"
            className="bg-brand-blue hover:bg-brand-blue-hover text-white px-10 py-4 rounded-md text-base sm:text-lg font-bold no-underline transition-all border border-blue-400/25 shadow-xl shadow-blue-950/40 hover:shadow-2xl inline-flex items-center gap-3"
          >
            Build Your Resume Now
            <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 10h10M11 6l4 4-4 4" />
            </svg>
          </a>
        </div>
        <p className="text-xs text-gray-400">Free instant preview • No credit card required</p>
      </div>
    </section>
  );
}
