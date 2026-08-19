import { AccoladeIcon } from "./LogoIcon";

const XIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
  </svg>
);

const LinkedinIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.25V10.9H6.46M7.86 6.78a1.62 1.62 0 1 0 0 3.24 1.62 1.62 0 0 0 0-3.24z" />
  </svg>
);

const YoutubeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const GithubIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

export default function Footer() {
  return (
    <footer className="bg-[#2D3639] text-white border-t border-gray-700/60 pt-16 pb-8 px-4 sm:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-10 mb-14">
          
          <div className="md:col-span-2 space-y-4">
            <a href="/" className="flex items-center gap-2.5 text-xl font-extrabold text-white no-underline font-heading">
              <AccoladeIcon className="w-8 h-8" />
              <span>Resume<span className="text-brand-green">st</span></span>
            </a>
            <p className="text-gray-300 text-xs sm:text-sm leading-relaxed max-w-sm">
              Aynemra helps job seekers write, format, and optimize their resumes with real-time ATS scoring and AI assistance.
            </p>
            <div className="flex gap-2.5 pt-2">
              <a href="#" className="w-9 h-9 rounded-md bg-gray-700/60 border border-gray-600 flex items-center justify-center text-gray-300 hover:bg-brand-green hover:text-white hover:border-brand-green transition-all" aria-label="Twitter X">
                <XIcon />
              </a>
              <a href="#" className="w-9 h-9 rounded-md bg-gray-700/60 border border-gray-600 flex items-center justify-center text-gray-300 hover:bg-brand-green hover:text-white hover:border-brand-green transition-all" aria-label="LinkedIn">
                <LinkedinIcon />
              </a>
              <a href="#" className="w-9 h-9 rounded-md bg-gray-700/60 border border-gray-600 flex items-center justify-center text-gray-300 hover:bg-brand-green hover:text-white hover:border-brand-green transition-all" aria-label="YouTube">
                <YoutubeIcon />
              </a>
              <a href="#" className="w-9 h-9 rounded-md bg-gray-700/60 border border-gray-600 flex items-center justify-center text-gray-300 hover:bg-brand-green hover:text-white hover:border-brand-green transition-all" aria-label="GitHub">
                <GithubIcon />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider mb-4 font-heading">
              Resume Tools
            </h4>
            <ul className="space-y-2.5 list-none text-xs sm:text-sm text-gray-300">
              <li><a href="#" className="hover:text-brand-green transition">AI Resume Builder</a></li>
              <li><a href="#" className="hover:text-brand-green transition">Resume Templates</a></li>
              <li><a href="#" className="hover:text-brand-green transition">ATS Score Checker</a></li>
              <li><a href="#" className="hover:text-brand-green transition">Cover Letter Generator</a></li>
              <li><a href="#" className="hover:text-brand-green transition">Job Application Tracker</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider mb-4 font-heading">
              Resources
            </h4>
            <ul className="space-y-2.5 list-none text-xs sm:text-sm text-gray-300">
              <li><a href="#" className="hover:text-brand-green transition">Resume Examples</a></li>
              <li><a href="#" className="hover:text-brand-green transition">Cover Letter Examples</a></li>
              <li><a href="#" className="hover:text-brand-green transition">Career Blog</a></li>
              <li><a href="#" className="hover:text-brand-green transition">ATS Optimizations</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-gray-300 uppercase tracking-wider mb-4 font-heading">
              Company
            </h4>
            <ul className="space-y-2.5 list-none text-xs sm:text-sm text-gray-300">
              <li><a href="#" className="hover:text-brand-green transition">About Us</a></li>
              <li><a href="#" className="hover:text-brand-green transition">Pricing Plans</a></li>
              <li><a href="#" className="hover:text-brand-green transition">Help Center</a></li>
              <li><a href="#" className="hover:text-brand-green transition">Contact Support</a></li>
            </ul>
          </div>

        </div>

        <div className="pt-8 border-t border-gray-700/60 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-400">
          <p>© 2026 Aynemra. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-gray-200 transition">Privacy Policy</a>
            <a href="#" className="hover:text-gray-200 transition">Terms of Service</a>
            <a href="#" className="hover:text-gray-200 transition">Security</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
