'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLogin?: () => void;
}

export default function AuthModal({ isOpen, onClose, onLogin }: AuthModalProps) {
  const router = useRouter();
  const [emailInput, setEmailInput] = useState('');

  useEffect(() => {
    if (isOpen) {
      const isAuthed =
        typeof window !== 'undefined' &&
        Boolean(localStorage.getItem('access_token') || localStorage.getItem('isLoggedIn') === 'true');
      if (isAuthed) {
        if (onLogin) onLogin();
        else onClose();
      }
    }
  }, [isOpen, onLogin, onClose]);

  const redirectToAuth = (path: '/login' | '/signup') => {
    const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/dashboard/templates';
    const params = new URLSearchParams();
    params.set('next', currentPath);
    if (emailInput.trim()) {
      params.set('email', emailInput.trim());
    }
    router.push(`${path}?${params.toString()}`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-center items-center bg-gray-900/40 backdrop-blur-sm print:hidden" onClick={onClose}>
      <div 
        className="bg-white rounded-xl shadow-2xl w-full max-w-[440px] p-8 relative flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition-colors text-xl font-light">✕</button>

        <div className="text-center mb-6 mt-2">
          <h2 className="text-[26px] font-bold text-gray-900 tracking-tight">Save & Download</h2>
          <p className="text-[13px] text-gray-600 mt-1">
            Already have an account?{' '}
            <button
              onClick={() => redirectToAuth('/login')}
              className="text-brand-charcoal hover:underline font-bold text-[#6B5EE1]"
            >
              Log in
            </button>
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={() => redirectToAuth('/login')}
            className="w-full flex items-center justify-center gap-2 border border-gray-200 rounded-lg py-2.5 hover:bg-gray-50 transition-colors"
          >
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5" />
            <span className="text-[14px] font-semibold text-gray-700">Continue with Google</span>
          </button>
          
          <button
            onClick={() => redirectToAuth('/login')}
            className="w-full flex items-center justify-center gap-2 border border-gray-200 rounded-lg py-2.5 hover:bg-gray-50 transition-colors"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#0A66C2]" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
            <span className="text-[14px] font-semibold text-gray-700">Continue with LinkedIn</span>
          </button>
        </div>

        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-gray-200"></div>
          <span className="text-[12px] text-gray-400 font-medium px-1">or continue with</span>
          <div className="flex-1 h-px bg-gray-200"></div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            redirectToAuth('/signup');
          }}
          className="flex flex-col gap-4"
        >
          <input 
            type="email" 
            value={emailInput}
            onChange={(e) => setEmailInput(e.target.value)}
            placeholder="Your email address" 
            className="w-full border border-gray-200 rounded-lg px-4 py-3 text-[14px] text-gray-800 placeholder-gray-400 focus:outline-none focus:border-[#2DC08D] focus:ring-1 focus:ring-[#2DC08D] transition-all"
          />
          <button
            type="submit"
            className="w-full bg-[#2DC08D] hover:bg-[#25a578] text-white font-bold rounded-lg py-3 text-[15px] transition-colors shadow-[0_4px_14px_rgba(45,192,141,0.39)]"
          >
            Continue
          </button>
        </form>

        <p className="text-[11px] text-gray-500 text-center mt-6 px-4 leading-relaxed">
          By signing up, you agree with our <a href="/terms" className="text-[#6B5EE1] hover:underline decoration-[#6B5EE1]/40 underline-offset-2">terms of service</a> and <a href="/privacy" className="text-[#6B5EE1] hover:underline decoration-[#6B5EE1]/40 underline-offset-2">privacy policy</a>.
        </p>
      </div>
    </div>
  );
}
