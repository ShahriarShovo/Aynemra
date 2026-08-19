export default function Stats() {
  const stats = [
    { value: "15M+", label: "Resumes Created", desc: "Across 180+ countries" },
    { value: "10M+", label: "Resume Examples", desc: "Tailored by job title" },
    { value: "11 Years", label: "Helping Job Seekers", desc: "Proven track record" },
    { value: "1M+", label: "Monthly Readers", desc: "Expert career guides" },
  ];

  return (
    <section className="py-20 px-4 sm:px-8 bg-[#F3F2FB] border-b border-[#E8ECF0]">
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white p-8 rounded-2xl border border-purple-100 shadow-sm text-center hover:shadow-md transition-all"
          >
            <div className="text-[clamp(2.5rem,4.5vw,3.5rem)] font-extrabold text-[#5F4DC7] font-heading mb-1 leading-none">
              {s.value}
            </div>
            <div className="text-base font-bold text-brand-charcoal font-heading mb-1">
              {s.label}
            </div>
            <div className="text-xs text-brand-muted">
              {s.desc}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
