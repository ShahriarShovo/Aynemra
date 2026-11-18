'use client';
import React from 'react';

// ─── Top Builder Navbar ─────────────────────────────────────────────────────
const UndoIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 7v6h6"/><path d="M3 13A9 9 0 1 0 6 6.7L3 13"/>
  </svg>
);
const RedoIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 7v6h-6"/><path d="M21 13A9 9 0 1 1 18 6.7L21 13"/>
  </svg>
);
const HistoryIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
  </svg>
);
const WrenchIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>
  </svg>
);
const CheckCircleIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/>
  </svg>
);
const ArrowUpDownIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="17 11 12 6 7 11"/><polyline points="17 18 12 13 7 18"/>
  </svg>
);
const LayoutIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
  </svg>
);
const SunMoonIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
);
const ChevronDownIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

interface BuilderNavbarProps {
  onRearrange: () => void;
  onFixResume: () => void;
  onCheckTailor: () => void;
  onTemplates: () => void;
  onDesign: () => void;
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

export default function BuilderNavbar({ onRearrange, onFixResume, onCheckTailor, onTemplates, onDesign }: BuilderNavbarProps) {
  const [isLoggedIn, setIsLoggedIn] = React.useState(false);

  React.useEffect(() => {
    const isAuthed =
      typeof window !== 'undefined' &&
      Boolean(localStorage.getItem('access_token') || localStorage.getItem('isLoggedIn') === 'true');
    setIsLoggedIn(isAuthed);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-gray-200">
      {/* Warning bar */}
      {!isLoggedIn && (
        <div className="bg-amber-50/90 border-b border-amber-200/60 px-6 py-1.5 flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-amber-500 flex items-center justify-center text-white text-[10px] font-bold">!</div>
          <span className="text-[12px] text-amber-900 font-medium">You are in guest preview mode. Sign in to save your progress.</span>
          <div className="ml-auto flex items-center gap-3">
            <a href="/login" className="border border-gray-300 text-[12px] text-gray-700 font-semibold px-3 py-1 rounded hover:bg-white transition-colors">
              Login
            </a>
            <a href="/signup" className="bg-brand-green hover:bg-brand-green-hover text-white text-[12px] font-bold px-4 py-1 rounded transition-colors">
              Sign Up
            </a>
          </div>
        </div>
      )}

      {/* Main toolbar */}
      <div className="px-4 py-1.5 flex items-center gap-1 overflow-x-auto">
        <NavItem icon={<WrenchIcon />} label="Fix Resume" onClick={onFixResume} />
        <NavItem icon={<CheckCircleIcon />} label="Check & Tailor" onClick={onCheckTailor} />
        <NavItem icon={<ArrowUpDownIcon />} label="Rearrange" onClick={onRearrange} />
        <NavItem icon={<LayoutIcon />} label="Templates" onClick={onTemplates} />
        <NavItem icon={<SunMoonIcon />} label="Design & Font" onClick={onDesign} />

        <div className="flex items-center gap-1 ml-auto">
          <button className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors" aria-label="Undo">
            <UndoIcon />
          </button>
          <button className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded transition-colors" aria-label="Redo">
            <RedoIcon />
          </button>
          <div className="w-px h-5 bg-gray-200 mx-1" />
          <button className="flex items-center gap-1.5 text-[13px] font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md px-2 py-1.5 transition-colors">
            <HistoryIcon /> History
          </button>
        </div>
      </div>
    </header>
  );
}
