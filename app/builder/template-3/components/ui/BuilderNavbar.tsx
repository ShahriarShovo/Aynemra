
'use client';
import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/lib/apiClient';
import { AccoladeIcon } from "@/app/(landing)/components/LogoIcon";

// ─── Icons ──────────────────────────────────────────────────────────────────

const UndoIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 15 3 9m0 0 6-6M3 9h12a6 6 0 0 1 0 12h-3" />
  </svg>
);

const RedoIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m15 15 6-6m0 0-6-6m6 6H9a6 6 0 0 0 0 12h3" />
  </svg>
);

const HistoryIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const ResetIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

const ArrowUpDownIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="17 11 12 6 7 11" />
    <polyline points="17 18 12 13 7 18" />
  </svg>
);

const SunMoonIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" />
    <line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" />
    <line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </svg>
);

const ChevronDownIcon = ({ className = '' }: { className?: string }) => (
  <svg className={className} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const TemplatesIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="8" height="8" rx="2" />
    <rect x="13" y="3" width="8" height="5" rx="2" />
    <rect x="13" y="10" width="8" height="11" rx="2" />
    <rect x="3" y="13" width="8" height="8" rx="2" />
  </svg>
);

const ResumeIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
    <path d="M14 2v6h6M8 13h8M8 17h8" />
  </svg>
);

const SettingsIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="3" />
    <path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.6-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.6a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.6 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8z" transform="translate(-1 -1)" />
  </svg>
);

const LogoutIcon = () => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

// ─── Interfaces ────────────────────────────────────────────────────────────

interface BuilderNavbarProps {
  onRearrange: () => void;
  onDesign: () => void;
  onReset?: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
}

// ─── Navigation Item ────────────────────────────────────────────────────────

const NavItem = ({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
}) => (
  <button
    onClick={onClick}
    className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors group"
  >
    <span className="text-gray-500 group-hover:text-gray-700">{icon}</span>
    {label}
  </button>
);

// ─── Profile Dropdown Item ──────────────────────────────────────────────────

const ProfileMenuItem = ({
  href,
  icon,
  label,
  active,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}) => (
  <Link
    href={href}
    onClick={onClick}
    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all ${
      active
        ? 'bg-[#F0FBF7] text-[#159A70]'
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
    }`}
  >
    <span className={active ? 'text-[#159A70]' : 'text-gray-400'}>
      {icon}
    </span>
    <span>{label}</span>

    {active && (
      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-[#2DC08D]" />
    )}
  </Link>
);

// ─── Main Navbar ────────────────────────────────────────────────────────────

export default function BuilderNavbar({
  onRearrange,
  onDesign,
  onReset,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
}: BuilderNavbarProps) {
  const pathname = usePathname();

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  // ─── Authentication ─────────────────────────────────────────────────────

  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('access_token');
      const legacyLogged = localStorage.getItem('isLoggedIn') === 'true';
      const isAuthed = Boolean(token || legacyLogged);

      setIsLoggedIn(isAuthed);

      if (isAuthed) {
        if (!localStorage.getItem('isLoggedIn')) {
          localStorage.setItem('isLoggedIn', 'true');
        }

        setUserName(localStorage.getItem('user_full_name') || 'User');
        setUserEmail(localStorage.getItem('user_email') || '');
      } else {
        setUserName('');
        setUserEmail('');
      }
    };

    checkAuth();

    window.addEventListener('auth-change', checkAuth);

    return () => {
      window.removeEventListener('auth-change', checkAuth);
    };
  }, []);

  // ─── Close Dropdown on Outside Click / Escape ────────────────────────────

  useEffect(() => {
    if (!isProfileOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsProfileOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isProfileOpen]);

  // ─── Avatar Initials ────────────────────────────────────────────────────

  const getInitials = (name: string) => {
    const words = name.trim().split(/\s+/).filter(Boolean);

    if (!words.length) return 'U';

    return words
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');
  };

  const closeProfile = () => setIsProfileOpen(false);

  const isActive = (path: string) => {
    if (path === '/dashboard') {
      return pathname === '/dashboard';
    }

    return pathname === path || pathname.startsWith(`${path}/`);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">

      {/* ─── Top Header Bar ─────────────────────────────────────────────── */}
      <div className="bg-white border-b border-gray-100 px-4 sm:px-6 py-2 flex items-center justify-between gap-4">

        {/* Top Left */}
        <div className="flex items-center gap-3 min-w-0">

          <Link
            href={isLoggedIn ? '/dashboard/templates' : '/'}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-gray-200 hover:border-gray-300 bg-gray-50/80 hover:bg-gray-100 text-gray-700 hover:text-brand-purple transition-all group shadow-2xs shrink-0"
            title={isLoggedIn ? 'Back to Templates' : 'Back to Home'}
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500 group-hover:text-brand-purple group-hover:-translate-x-0.5 transition-transform">
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>

            <span className="text-xs font-bold text-gray-700 group-hover:text-brand-purple whitespace-nowrap">
              {isLoggedIn ? 'Back to Templates' : 'Back to Home'}
            </span>
          </Link>

          <span className="h-4 w-px bg-gray-200 hidden sm:block shrink-0" />

          <Link
            href={isLoggedIn ? '/dashboard/templates' : '/'}
            className="flex items-center gap-1.5 font-heading font-extrabold text-brand-charcoal text-base no-underline hover:opacity-90 transition-opacity shrink-0"
            title={isLoggedIn ? 'Templates Dashboard' : 'Aynemra Home'}
          >
            <AccoladeIcon className="h-5 w-5" />

            <span>
              Aynem<span className="text-brand-purple">ra</span>
            </span>
          </Link>
        </div>

        {/* ─── Top Right: Authentication / Profile ─────────────────────── */}
        {!isLoggedIn ? (
          <div className="flex items-center gap-2.5 shrink-0">

            <span className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200/80 px-2 py-0.5 rounded-md font-medium hidden md:inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              Guest Mode
            </span>

            <Link
              href={`/login?next=${encodeURIComponent(pathname || '/dashboard/templates')}`}
              className="border border-gray-300 text-[12px] text-gray-700 font-semibold px-3 py-1.5 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Sign In
            </Link>

            <Link
              href={`/signup?next=${encodeURIComponent(pathname || '/dashboard/templates')}`}
              className="bg-brand-green hover:bg-brand-green-hover text-white text-[12px] font-bold px-3.5 py-1.5 rounded-lg transition-colors shadow-xs"
            >
              Sign Up
            </Link>
          </div>
        ) : (
          <div className="relative shrink-0" ref={profileRef}>

            {/* ─── Profile Trigger ─────────────────────────────────────── */}
            <button
              type="button"
              onClick={() => setIsProfileOpen((prev) => !prev)}
              className={`group flex items-center gap-2 pl-1 pr-1.5 py-0.5 rounded-full border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2DC08D]/40 ${
                isProfileOpen
                  ? 'border-[#2DC08D]/50 bg-[#F7FCFA] shadow-sm'
                  : 'border-transparent hover:border-gray-200 hover:bg-gray-50'
              }`}
              aria-label="User profile"
              aria-expanded={isProfileOpen}
              aria-haspopup="true"
            >
              {/* Avatar */}
              <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-[#36C99B] to-[#159A70] text-white text-[11px] font-bold tracking-wide shadow-[0_2px_5px_rgba(21,154,112,0.25)] ring-2 ring-white shrink-0">
                {getInitials(userName)}
              </div>

              {/* User Name */}
              <span className="hidden sm:block max-w-[125px] truncate text-[12px] font-semibold text-gray-700 group-hover:text-gray-900">
                {userName || 'My Account'}
              </span>

              <ChevronDownIcon
                className={`hidden sm:block text-gray-400 transition-transform duration-200 ${
                  isProfileOpen ? 'rotate-180 text-[#159A70]' : ''
                }`}
              />
            </button>

            {/* ─── Dropdown Panel ──────────────────────────────────────── */}
            {isProfileOpen && (
              <div className="absolute right-0 top-full mt-2.5 w-[280px] max-w-[calc(100vw-24px)] bg-white rounded-2xl border border-gray-100 shadow-[0_12px_40px_rgba(15,23,42,0.13)] z-50 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200">

                {/* Profile Header */}
                <div className="p-4 bg-gradient-to-br from-[#F0FBF7] via-white to-white">
                  <div className="flex items-center gap-3">

                    <div className="relative flex items-center justify-center w-11 h-11 rounded-full bg-gradient-to-br from-[#36C99B] to-[#159A70] text-white text-sm font-bold shadow-[0_3px_8px_rgba(21,154,112,0.2)] ring-4 ring-white shrink-0">
                      {getInitials(userName)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-bold text-gray-900 truncate">
                        {userName || 'My Account'}
                      </p>

                      <p className="text-[11px] text-gray-500 mt-0.5 truncate">
                        {userEmail || 'Welcome to Aynemra'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="h-px bg-gray-100" />

                {/* Navigation Links */}
                <div className="p-2">

                  <p className="px-3 pt-1 pb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-gray-400">
                    Workspace
                  </p>

                  <ProfileMenuItem
                    href="/dashboard/templates"
                    icon={<TemplatesIcon />}
                    label="Templates"
                    active={isActive('/dashboard/templates')}
                    onClick={closeProfile}
                  />

                  <ProfileMenuItem
                    href="/dashboard"
                    icon={<ResumeIcon />}
                    label="My Resumes"
                    active={isActive('/dashboard')}
                    onClick={closeProfile}
                  />

                  <ProfileMenuItem
                    href="/dashboard/settings"
                    icon={<SettingsIcon />}
                    label="Account Settings"
                    active={isActive('/dashboard/settings')}
                    onClick={closeProfile}
                  />
                </div>

                <div className="h-px bg-gray-100 mx-3" />

                {/* Sign Out */}
                <div className="p-2">
                  <button
                    type="button"
                    onClick={async () => {
                      setIsProfileOpen(false);
                      await logout();
                    }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] font-semibold text-red-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                  >
                    <LogoutIcon />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── Main Toolbar ───────────────────────────────────────────────── */}
      <div className="px-4 py-1.5 flex items-center gap-1 overflow-x-auto">

        <NavItem
          icon={<ArrowUpDownIcon />}
          label="Rearrange"
          onClick={onRearrange}
        />

        <NavItem
          icon={<SunMoonIcon />}
          label="Design & Font"
          onClick={onDesign}
        />

        <div className="flex items-center gap-1 ml-auto shrink-0">

          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={`w-8 h-8 flex items-center justify-center rounded transition-colors ${
              canUndo
                ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                : 'text-gray-300 cursor-not-allowed'
            }`}
            aria-label="Undo"
          >
            <UndoIcon />
          </button>

          <button
            onClick={onRedo}
            disabled={!canRedo}
            className={`w-8 h-8 flex items-center justify-center rounded transition-colors ${
              canRedo
                ? 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                : 'text-gray-300 cursor-not-allowed'
            }`}
            aria-label="Redo"
          >
            <RedoIcon />
          </button>

          <div className="w-px h-5 bg-gray-200 mx-1" />

          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-[13px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md px-2 py-1.5 transition-colors"
          >
            <ResetIcon />
            Reset
          </button>

          <button
            className="flex items-center gap-1.5 text-[13px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md px-2 py-1.5 transition-colors"
          >
            <HistoryIcon />
            History
          </button>
        </div>
      </div>
    </header>
  );
}
