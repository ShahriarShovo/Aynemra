'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/lib/apiClient';

// ─── Top Builder Navbar ─────────────────────────────────────────────────────
const UndoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
  </svg>

);
const RedoIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path strokeLinecap="round" strokeLinejoin="round" d="m15 15 6-6m0 0-6-6m6 6H9a6 6 0 0 0 0 12h3" />
  </svg>

);
const HistoryIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
  </svg>
);
const ResetIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" />
  </svg>
);
const WrenchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </svg>
);
const CheckCircleIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" /><polyline points="9 12 11 14 15 10" />
  </svg>
);
const ArrowUpDownIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="17 11 12 6 7 11" /><polyline points="17 18 12 13 7 18" />
  </svg>
);
const LayoutIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" />
  </svg>
);
const SunMoonIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
);
const ChevronDownIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

interface BuilderNavbarProps {
  onRearrange: () => void;
  onDesign: () => void;
  onReset?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
}

const NavItem = ({ icon, label, onClick, badge }: { icon: React.ReactNode; label: string; onClick?: () => void; badge?: string }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors group"
  >
    <span className="text-gray-500 group-hover:text-gray-700">{icon}</span>
    {label}
    {badge && <span className="ml-0.5 text-gray-400"><ChevronDownIcon /></span>}
  </button>
);

export default function BuilderNavbar({ onRearrange, onDesign, onReset, onUndo, onRedo, canUndo, canRedo }: BuilderNavbarProps) {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('access_token') : null;
      const legacyLogged = typeof window !== 'undefined' ? localStorage.getItem('isLoggedIn') === 'true' : false;
      const isAuthed = Boolean(token || legacyLogged);

      setIsLoggedIn(isAuthed);

      if (isAuthed && typeof window !== 'undefined') {
        if (!localStorage.getItem('isLoggedIn')) {
          localStorage.setItem('isLoggedIn', 'true');
        }
        setUserName(localStorage.getItem('user_full_name') || 'User');
        setUserEmail(localStorage.getItem('user_email') || '');
      }
    };

    checkAuth();
    window.addEventListener('auth-change', checkAuth);
    return () => window.removeEventListener('auth-change', checkAuth);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      {/* Top Header Bar */}
      <div className="bg-white border-b border-gray-100 px-4 sm:px-6 py-2 flex items-center justify-between gap-4">
        {/* Top Left: Back Button & Brand Title */}
        <div className="flex items-center gap-3">
          <Link
            href={isLoggedIn ? "/dashboard/templates" : "/"}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-gray-200 hover:border-gray-300 bg-gray-50/80 hover:bg-gray-100 text-gray-700 hover:text-brand-purple transition-all group shadow-2xs"
            title={isLoggedIn ? "Back to Templates" : "Back to Home"}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500 group-hover:text-brand-purple group-hover:-translate-x-0.5 transition-transform">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            <span className="text-xs font-bold text-gray-700 group-hover:text-brand-purple">
              {isLoggedIn ? "Back to Templates" : "Back to Home"}
            </span>
          </Link>

          <span className="h-4 w-px bg-gray-200 hidden sm:block"></span>

          <Link
            href={isLoggedIn ? "/dashboard/templates" : "/"}
            className="flex items-center gap-1.5 font-heading font-extrabold text-brand-charcoal text-base no-underline hover:opacity-90 transition-opacity"
            title={isLoggedIn ? "Templates Dashboard" : "Aynemra Home"}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-brand-green">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
            <span>Aynem<span className="text-brand-purple">ra</span></span>
          </Link>
        </div>

        {/* Top Right: Auth State / Profile */}
        {!isLoggedIn ? (
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md font-medium hidden md:inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></span>
              Guest Mode
            </span>
            {/* Sign In */}
            <Link
              href={`/login?next=${encodeURIComponent(pathname || '/dashboard/templates')}`}
              className="border border-gray-300 text-[12px] text-gray-700 font-semibold px-3 py-1 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Sign In
            </Link>

            {/* Sign Up */}
            <Link
              href={`/signup?next=${encodeURIComponent(pathname || '/dashboard/templates')}`}
              className="bg-brand-green hover:bg-brand-green-hover text-white text-[12px] font-bold px-3.5 py-1 rounded-lg transition-colors shadow-xs"
            >
              Sign Up
            </Link>
          </div>
        ) : (
          <div className="relative">
            <button
              onClick={() => setIsProfileOpen(!isProfileOpen)}
              className="flex items-center gap-2 rounded-full border border-gray-200 hover:border-brand-purple p-0.5 transition-all focus:outline-none"
              aria-label="User profile"
            >
              <div className="w-7 h-7 rounded-full bg-brand-purple text-white font-bold text-xs flex items-center justify-center shadow-xs">
                {userName ? userName.charAt(0).toUpperCase() : 'U'}
              </div>
            </button>

            {isProfileOpen && (
              <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg py-1 border border-gray-100 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-4 py-3 border-b border-gray-100">
                  <p className="text-sm font-bold text-gray-900 truncate">{userName || 'My Account'}</p>
                  <p className="text-xs font-medium text-gray-500 truncate">{userEmail || ''}</p>
                </div>
                <Link
                  href="/dashboard/templates"
                  onClick={() => setIsProfileOpen(false)}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand-purple transition-colors"
                >
                  Templates
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setIsProfileOpen(false)}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand-purple transition-colors"
                >
                  My Resumes
                </Link>
                <Link
                  href="/dashboard/settings"
                  onClick={() => setIsProfileOpen(false)}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 hover:text-brand-purple transition-colors"
                >
                  Account Settings
                </Link>
                <div className="border-t border-gray-100 my-1"></div>
                <button
                  onClick={async () => {
                    setIsProfileOpen(false);
                    await logout();
                  }}
                  className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors font-medium"
                >
                  Sign out
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Main toolbar */}
      <div className="px-4 py-1.5 flex items-center gap-1 overflow-x-auto">
        <NavItem icon={<ArrowUpDownIcon />} label="Rearrange" onClick={onRearrange} />
        <NavItem icon={<SunMoonIcon />} label="Design & Font" onClick={onDesign} />

        <div className="flex items-center gap-1 ml-auto">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={`w-8 h-8 flex items-center justify-center rounded transition-colors ${canUndo ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-100' : 'text-gray-300 cursor-not-allowed'}`}
            aria-label="Undo"
          >
            <UndoIcon />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className={`w-8 h-8 flex items-center justify-center rounded transition-colors ${canRedo ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-100' : 'text-gray-300 cursor-not-allowed'}`}
            aria-label="Redo"
          >
            <RedoIcon />
          </button>
          <div className="w-px h-5 bg-gray-200 mx-1" />
          <button onClick={onReset} className="flex items-center gap-1.5 text-[13px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md px-2 py-1.5 transition-colors">
            <ResetIcon /> Reset
          </button>
          <button className="flex items-center gap-1.5 text-[13px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md px-2 py-1.5 transition-colors">
            <HistoryIcon /> History
          </button>
        </div>
      </div>
    </header>
  );
}
