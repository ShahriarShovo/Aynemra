const RocketIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-brand-green">
    <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
    <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-3.05 11a22.35 22.35 0 0 1-3.95 2z" />
    <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
    <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
  </svg>
);

const steps = [
  {
    num: "01",
    title: "Pick a Template or Upload Your Resume",
    desc: "Choose from 20+ ATS-tested templates or upload your existing PDF/Word resume to re-format it instantly.",
  },
  {
    num: "02",
    title: "Write & Polish with AI Assistance",
    desc: "Use built-in AI bullet points, active verb suggestions, and automated summary generators tailored to your experience.",
  },
  {
    num: "03",
    title: "Tailor to Every Job in One Click",
    desc: "Paste any job advertisement to scan for missing keywords and automatically adjust your resume for maximum relevance.",
  },
  {
    num: "04",
    title: "Check Your ATS Score & Download",
    desc: "Run a 14-point ATS compliance check, fix formatting errors, and download a pixel-perfect PDF ready for submission.",
  },
];

export default function HowItWorks() {
  return (
    <section className="py-24 px-4 sm:px-8 bg-[#FAFBFD] border-b border-[#E8ECF0]" id="how-it-works">
      <div className="max-w-6xl mx-auto text-center mb-16">
        <span className="inline-flex items-center gap-2 bg-emerald-50 text-brand-green border border-emerald-200 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider mb-4">
          <RocketIcon /> Simple 4-Step Process
        </span>
        <h2 className="text-[clamp(2rem,3.8vw,2.75rem)] font-bold text-brand-charcoal mb-4 tracking-tight font-heading">
          Build your resume in 4 simple steps
        </h2>
        <p className="text-base sm:text-lg text-brand-muted max-w-2xl mx-auto">
          From blank page to ATS-optimized application in under 15 minutes.
        </p>
      </div>

      <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {steps.map((s) => (
          <div
            key={s.num}
            className="bg-white p-8 rounded-[20px] border border-[#E8ECF0] shadow-sm hover:shadow-md transition-all flex gap-6 items-start"
          >
            <div className="w-14 h-14 rounded-2xl bg-purple-50 text-[#5F4DC7] border border-purple-200 flex items-center justify-center font-extrabold text-xl flex-shrink-0 font-heading">
              {s.num}
            </div>
            <div>
              <h3 className="text-xl font-bold text-brand-charcoal font-heading mb-2">
                {s.title}
              </h3>
              <p className="text-sm sm:text-base text-brand-muted leading-relaxed">
                {s.desc}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
