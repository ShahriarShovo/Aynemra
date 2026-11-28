"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const isSignup = pathname === "/signup";
  const isForgot = pathname === "/forgot-password";
  const isLogin = !isSignup && !isForgot; // Default to login if not matched

  return (
    <div className="min-h-screen w-full flex bg-white font-sans">
      {/* LEFT SIDE - Visual/Brand (Hidden on Mobile) */}
      <div className={`hidden lg:flex lg:w-1/2 relative overflow-hidden text-white flex-col justify-between p-12 transition-colors duration-500 ${isSignup ? "bg-[#0F172A]" : isForgot ? "bg-[#134E4A]" : "bg-brand-charcoal"}`}>
        
        {/* Dynamic Background Elements - Conditional based on route */}
        {isLogin && (
          <>
            <div className="absolute top-[-10%] left-[-10%] w-[50%] aspect-square rounded-full bg-brand-purple/20 blur-[100px] pointer-events-none animate-pulse" style={{ animationDuration: '8s' }} />
            <div className="absolute bottom-[-10%] right-[-10%] w-[60%] aspect-square rounded-full bg-brand-green/20 blur-[120px] pointer-events-none animate-pulse" style={{ animationDuration: '10s', animationDelay: '2s' }} />
          </>
        )}
        {isSignup && (
          <>
            <div className="absolute top-[20%] right-[-10%] w-[50%] aspect-square rounded-full bg-blue-500/20 blur-[120px] pointer-events-none animate-pulse" style={{ animationDuration: '9s' }} />
            <div className="absolute bottom-[-20%] left-[-10%] w-[70%] aspect-square rounded-full bg-indigo-500/20 blur-[140px] pointer-events-none animate-pulse" style={{ animationDuration: '11s', animationDelay: '1s' }} />
          </>
        )}
        {isForgot && (
          <>
            <div className="absolute top-[10%] left-[20%] w-[60%] aspect-square rounded-full bg-teal-400/20 blur-[100px] pointer-events-none animate-pulse" style={{ animationDuration: '8s' }} />
          </>
        )}
        
        {/* Soft Grid Pattern */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />

        {/* Top Logo */}
        <Link href="/" className="relative z-10 flex items-center gap-2.5 text-2xl font-extrabold font-heading tracking-tight hover:opacity-80 transition-opacity w-fit no-underline">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-brand-green">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
          <span className="text-white">Aynem<span className="text-brand-purple">ra</span></span>
        </Link>

        {/* Middle Content - Conditional based on route */}
        <div className="relative z-10 max-w-md mt-10 animate-in fade-in slide-in-from-left-8 duration-700">
          {isLogin && (
            <>
              <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-6 tracking-tight">
                Build a resume that opens doors.
              </h1>
              <p className="text-gray-300 text-lg leading-relaxed mb-8">
                Join thousands of professionals who have advanced their careers with our intuitive, ATS-friendly resume builder.
              </p>

              {/* Floating Glassmorphism Testimonial Card */}
              <div className="bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-6 shadow-2xl relative transform transition-transform hover:scale-105 duration-300">
                <div className="absolute -top-3 -left-3 text-brand-green">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h4v10h-10z" />
                  </svg>
                </div>
                <p className="text-gray-200 text-sm leading-relaxed mb-4 italic pl-4">
                  &ldquo;Aynemra made it incredibly easy to format my experience perfectly. I landed interviews at three top tech companies within a week of applying.&ldquo;
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-600 overflow-hidden border-2 border-white/20">
                    <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&q=80" alt="Sarah J." className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <div className="text-white text-sm font-bold">Sarah Jenkins</div>
                    <div className="text-gray-400 text-xs">Product Manager</div>
                  </div>
                </div>
              </div>
            </>
          )}

          {isSignup && (
            <>
              <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-6 tracking-tight">
                Unlock your career potential.
              </h1>
              <p className="text-gray-300 text-lg leading-relaxed mb-8">
                Sign up today and get instant access to 20+ professional templates, automatic ATS checking, and expert layouts.
              </p>

              <div className="space-y-4">
                {[
                  { title: "ATS-Optimized Templates", desc: "Pass the resume robots every time." },
                  { title: "Intuitive Builder", desc: "No formatting struggles, just pure content." },
                  { title: "Download Anywhere", desc: "Pixel-perfect PDFs on any device." }
                ].map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
                    <div className="mt-1 flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                    </div>
                    <div>
                      <h3 className="text-white font-bold text-sm">{feature.title}</h3>
                      <p className="text-gray-400 text-xs mt-0.5">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {isForgot && (
            <>
              <h1 className="text-4xl lg:text-5xl font-bold leading-tight mb-6 tracking-tight">
                Secure your account.
              </h1>
              <p className="text-teal-100/80 text-lg leading-relaxed mb-8 max-w-sm">
                Get back to building your career. We&apos;ll help you recover your access safely and quickly.
              </p>
              
              <div className="p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-sm text-center">
                <div className="w-16 h-16 mx-auto mb-4 bg-teal-500/20 rounded-full flex items-center justify-center">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-teal-400" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                </div>
                <h3 className="text-white font-bold mb-2">Industry-grade security</h3>
                <p className="text-teal-100/60 text-xs leading-relaxed">
                  Your data is encrypted and stored securely. We ensure your professional information stays private.
                </p>
              </div>
            </>
          )}
        </div>

        {/* Bottom Footer */}
        <div className="relative z-10 text-sm text-gray-400 flex gap-6 mt-16">
          <Link href="/" className="hover:text-white transition-colors">Back to home</Link>
          <Link href="#" className="hover:text-white transition-colors">Privacy Policy</Link>
          <Link href="#" className="hover:text-white transition-colors">Terms of Service</Link>
        </div>
      </div>

      {/* RIGHT SIDE - Form Container */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 lg:p-24 bg-white relative">
        {/* Mobile Logo (only visible on mobile) */}
        <Link href="/" className="absolute top-8 left-8 lg:hidden flex items-center gap-2 text-xl font-extrabold font-heading text-brand-charcoal no-underline hover:opacity-80 transition-opacity">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-brand-green">
            <path d="M12 2L2 7l10 5 10-5-10-5z" />
            <path d="M2 17l10 5 10-5" />
            <path d="M2 12l10 5 10-5" />
          </svg>
          <span>Aynem<span className="text-brand-purple">ra</span></span>
        </Link>

        <div className="w-full max-w-md mt-12 lg:-mt-16">
          {children}
        </div>
      </div>
    </div>
  );
}
