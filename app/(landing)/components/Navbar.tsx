"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { AccoladeIcon } from "./LogoIcon";

const ChevronDown = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="ml-0.5 opacity-60">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const BoxIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
);

const CheckCircleIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
);

const FileIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
);

const DocumentIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
);

const UsersIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
);

const BookIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>
);

const PresentationIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h20"/><path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3"/><path d="M12 21v-5"/><path d="M8 21h8"/></svg>
);

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 h-[72px] flex items-center ${
          scrolled
            ? "bg-white/95 backdrop-blur-md border-b border-[#E8ECF0] shadow-sm"
            : "bg-white border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between px-4 sm:px-8">
          
          {/* Left Section: Logo + Nav */}
          <div className="flex items-center gap-6 lg:gap-10">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 text-xl font-extrabold text-brand-charcoal no-underline font-heading">
              <AccoladeIcon className="w-8 h-8" />
              <span>Aynem<span className="text-brand-purple">ra</span></span>
            </Link>

            {/* Desktop Links */}
            <nav className="hidden lg:flex items-center gap-2">
              
              {/* Resume Menu */}
              <div className="group relative">
                <button className="flex items-center gap-1.5 px-3 py-2 rounded-md text-brand-charcoal text-[15px] font-semibold hover:bg-gray-100 transition-colors">
                  Resume <ChevronDown />
                </button>
                <div className="absolute top-full left-0 pt-3 hidden group-hover:block w-[300px]">
                  <div className="bg-white border border-gray-100 shadow-xl rounded-xl p-5">
                    <p className="text-[11px] font-bold text-gray-400 tracking-wider mb-4 uppercase">Create</p>
                    <div className="space-y-4">
                      <a href="#" className="flex items-start gap-3 hover:bg-gray-50 p-2 -m-2 rounded-lg transition-colors no-underline">
                        <div className="w-10 h-10 rounded-md bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-500 shrink-0">
                          <DocumentIcon />
                        </div>
                        <div>
                          <div className="text-[13px] font-bold text-brand-charcoal">Create New Resume</div>
                          <div className="text-[12px] text-gray-500 mt-0.5">Start from scratch with our builder</div>
                        </div>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tools Menu */}
              <div className="group relative">
                <button className="flex items-center gap-1.5 px-3 py-2 rounded-md text-brand-charcoal text-[15px] font-semibold hover:bg-gray-100 transition-colors">
                  Tools <ChevronDown />
                </button>
                <div className="absolute top-full left-0 pt-3 hidden group-hover:block w-[550px]">
                  <div className="bg-white border border-gray-100 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] rounded-xl p-6 flex gap-8">
                    
                    {/* Left Column */}
                    <div className="flex-1">
                      <p className="text-[11px] font-bold text-gray-400 tracking-wider mb-4 uppercase">Tools</p>
                      <div className="space-y-4">
                        <a href="#" className="flex items-start gap-3 hover:bg-gray-50 p-2 -m-2 rounded-lg transition-colors no-underline">
                          <div className="w-10 h-10 rounded-md bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-600 shrink-0">
                            <BoxIcon />
                          </div>
                          <div>
                            <div className="text-[14px] font-bold text-brand-charcoal">Professional Resume Builder</div>
                            <div className="text-[12px] text-gray-500 mt-0.5">Build a resume that lands interviews</div>
                          </div>
                        </a>
                        <a href="#" className="flex items-start gap-3 hover:bg-gray-50 p-2 -m-2 rounded-lg transition-colors no-underline">
                          <div className="w-10 h-10 rounded-md bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-600 shrink-0">
                            <CheckCircleIcon />
                          </div>
                          <div>
                            <div className="text-[14px] font-bold text-brand-charcoal">Resume Checker</div>
                            <div className="text-[12px] text-gray-500 mt-0.5">Is your resume good enough?</div>
                          </div>
                        </a>
                        <a href="#" className="flex items-start gap-3 hover:bg-gray-50 p-2 -m-2 rounded-lg transition-colors no-underline">
                          <div className="w-10 h-10 rounded-md bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-600 shrink-0">
                            <FileIcon />
                          </div>
                          <div>
                            <div className="text-[14px] font-bold text-brand-charcoal">Resume Templates</div>
                            <div className="text-[12px] text-gray-500 mt-0.5">Free and premium templates</div>
                          </div>
                        </a>
                        <a href="#" className="flex items-start gap-3 hover:bg-gray-50 p-2 -m-2 rounded-lg transition-colors no-underline">
                          <div className="w-10 h-10 rounded-md bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-600 shrink-0">
                            <DocumentIcon />
                          </div>
                          <div>
                            <div className="text-[14px] font-bold text-brand-charcoal">Resume Examples</div>
                            <div className="text-[12px] text-gray-500 mt-0.5">Generate or explore</div>
                          </div>
                        </a>
                      </div>
                    </div>

                    <div className="w-[1px] bg-gray-100"></div>

                    {/* Right Column */}
                    <div className="flex-1">
                      <p className="text-[11px] font-bold text-gray-400 tracking-wider mb-4 uppercase">Learning</p>
                      <div className="space-y-4 pt-2">
                        <a href="#" className="block text-[14px] font-semibold text-gray-600 hover:text-brand-purple no-underline py-1">How to write a resume</a>
                        <a href="#" className="block text-[14px] font-semibold text-gray-600 hover:text-brand-purple no-underline py-1">Choosing a resume format</a>
                        <a href="#" className="block text-[14px] font-semibold text-gray-600 hover:text-brand-purple no-underline py-1">Writing a resume summary</a>
                        <a href="#" className="block text-[14px] font-semibold text-gray-600 hover:text-brand-purple no-underline py-1">Fit your experience on one page</a>
                      </div>
                    </div>

                  </div>
                </div>
              </div>

              {/* Organizations Menu */}
              <div className="group relative">
                <button className="flex items-center gap-1.5 px-3 py-2 rounded-md text-brand-charcoal text-[15px] font-semibold hover:bg-gray-100 transition-colors">
                  Organizations <ChevronDown />
                </button>
                <div className="absolute top-full left-0 pt-3 hidden group-hover:block w-[350px]">
                  <div className="bg-white border border-gray-100 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] rounded-xl p-5">
                    <p className="text-[11px] font-bold text-gray-400 tracking-wider mb-4 uppercase">Use Cases</p>
                    <div className="space-y-4">
                      <a href="#" className="flex items-center gap-3 hover:bg-gray-50 p-2 -m-2 rounded-lg transition-colors no-underline">
                         <div className="w-10 h-10 rounded-md bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-600 shrink-0">
                            <UsersIcon />
                         </div>
                         <div>
                           <div className="text-[14px] font-bold text-brand-charcoal">Recruitment</div>
                           <div className="text-[12px] text-gray-500 mt-0.5">On-brand resumes that land interviews</div>
                         </div>
                      </a>
                      <a href="#" className="flex items-center gap-3 hover:bg-gray-50 p-2 -m-2 rounded-lg transition-colors no-underline">
                         <div className="w-10 h-10 rounded-md bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-600 shrink-0">
                            <BookIcon />
                         </div>
                         <div>
                           <div className="text-[14px] font-bold text-brand-charcoal">Higher Education</div>
                           <div className="text-[12px] text-gray-500 mt-0.5">Support more students at scale</div>
                         </div>
                      </a>
                      <a href="#" className="flex items-center gap-3 hover:bg-gray-50 p-2 -m-2 rounded-lg transition-colors no-underline">
                         <div className="w-10 h-10 rounded-md bg-gray-50 border border-gray-100 flex items-center justify-center text-gray-600 shrink-0">
                            <PresentationIcon />
                         </div>
                         <div>
                           <div className="text-[14px] font-bold text-brand-charcoal">Career Coaches</div>
                           <div className="text-[12px] text-gray-500 mt-0.5">Deliver ATS-friendly resumes faster</div>
                         </div>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              {/* Pricing */}
              <a href="#pricing" className="px-3 py-2 rounded-md text-brand-charcoal text-[15px] font-semibold hover:bg-gray-100 transition-colors no-underline ml-2">
                Pricing
              </a>

            </nav>
          </div>

          {/* Right Section: Actions */}
          <div className="hidden lg:flex items-center gap-3">
            <a
              href="#signin"
              className="text-brand-charcoal text-[15px] font-bold border-2 border-brand-charcoal px-5 py-2 rounded-md no-underline hover:bg-brand-charcoal hover:text-white transition-all"
            >
              Sign In
            </a>
            <a
              href="#cta"
              className="bg-brand-green hover:bg-brand-green-hover text-white text-[15px] font-bold px-5 py-2.5 rounded-md no-underline transition-all shadow-sm hover:shadow-md"
            >
              Get Started
            </a>
          </div>

          {/* Mobile Toggle */}
          <button
            className="lg:hidden p-2 text-brand-charcoal bg-transparent border-0 cursor-pointer"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle Menu"
          >
            <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
              {mobileOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed top-[72px] left-0 right-0 bottom-0 bg-white z-40 p-6 flex flex-col gap-4 lg:hidden border-t border-gray-100 shadow-xl overflow-y-auto">
          {["Resume", "Tools", "Organizations", "Pricing"].map((label) => (
            <a
              key={label}
              href={`#${label.toLowerCase().replace(/ /g, "-")}`}
              className="text-brand-charcoal text-base font-semibold no-underline py-3 border-b border-gray-100 flex items-center justify-between"
              onClick={() => setMobileOpen(false)}
            >
              {label}
              {label !== "Pricing" && <ChevronDown />}
            </a>
          ))}
          <div className="flex flex-col gap-3 mt-6">
            <a
              href="#signin"
              className="text-center text-brand-charcoal font-bold border-2 border-brand-charcoal py-3 rounded-md no-underline"
              onClick={() => setMobileOpen(false)}
            >
              Sign In
            </a>
            <a
              href="#cta"
              className="text-center bg-brand-green text-white font-bold py-3.5 rounded-md no-underline shadow"
              onClick={() => setMobileOpen(false)}
            >
              Get Started
            </a>
          </div>
        </div>
      )}
    </>
  );
}
