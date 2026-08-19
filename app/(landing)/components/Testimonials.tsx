const Star = () => (
  <svg viewBox="0 0 20 20" className="w-4 h-4 fill-amber-400">
    <path d="M10 1l2.39 4.84L17.82 7l-3.91 3.81.92 5.38L10 13.47l-4.83 2.72.92-5.38L2.18 7l5.43-.79L10 1z" />
  </svg>
);

const ChatBubbleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-brand-purple">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const testimonials = [
  {
    quote: "Aynemra helped me tailor my resume for 5 different senior roles in under an hour. I received interview invitations from 4 of them, including my dream company!",
    name: "Sarah Mitchell",
    role: "Senior Product Manager",
    company: "Hired at Stripe",
    initials: "SM",
  },
  {
    quote: "The ATS checker pinpointed exact keyword gaps I was missing. Once I applied the AI recommendations, my callback rate quadrupled immediately.",
    name: "Marcus Vance",
    role: "Lead DevOps Architect",
    company: "Hired at Datadog",
    initials: "MV",
  },
  {
    quote: "Clean, professional templates that pass ATS parsing without glitching. The real-time line rewriter saved me hours of drafting.",
    name: "Elena Rostova",
    role: "Director of Marketing",
    company: "Hired at Spotify",
    initials: "ER",
  },
];

export default function Testimonials() {
  return (
    <section className="py-24 px-4 sm:px-8 bg-white border-b border-[#E8ECF0]" id="reviews">
      <div className="max-w-6xl mx-auto text-center mb-16">
        <span className="inline-flex items-center gap-2 bg-purple-50 text-brand-purple border border-purple-100 rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider mb-4">
          <ChatBubbleIcon /> Verified Reviews
        </span>
        <h2 className="text-[clamp(2rem,3.8vw,2.75rem)] font-bold text-brand-charcoal mb-4 tracking-tight font-heading">
          Trusted by professionals who got hired
        </h2>
        <p className="text-base sm:text-lg text-brand-muted max-w-2xl mx-auto">
          Over 10 million job seekers use Aynemra to build interview-winning resumes.
        </p>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        {testimonials.map((t) => (
          <div
            key={t.name}
            className="bg-[#FAFBFD] p-8 rounded-[20px] border border-[#E8ECF0] shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => <Star key={i} />)}
              </div>
              <p className="text-brand-slate italic text-sm sm:text-base leading-relaxed mb-6">
                &ldquo;{t.quote}&rdquo;
              </p>
            </div>

            <div className="flex items-center gap-3.5 pt-4 border-t border-gray-200">
              <div className="w-11 h-11 rounded-full bg-[#5F4DC7] text-white font-extrabold flex items-center justify-center text-sm shadow-sm font-heading">
                {t.initials}
              </div>
              <div>
                <strong className="block text-brand-charcoal font-bold text-sm font-heading">
                  {t.name}
                </strong>
                <span className="text-xs text-brand-muted block">{t.role}</span>
                <span className="text-[11px] font-bold text-brand-green">{t.company}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
