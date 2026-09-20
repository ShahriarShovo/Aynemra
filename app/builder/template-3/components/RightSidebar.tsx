'use client';
import React from 'react';

const EyeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
  </svg>
);
const DownloadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);
const LinkIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>
  </svg>
);
const ShareIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
  </svg>
);
const StarIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
);

interface RightSidebarProps {
  onPreview: () => void;
  onDownload: () => void;
  onShareLink: () => void;
  onShare: () => void;
  onPremium: () => void;
}

const SIDEBAR_ACTIONS = [
  { Icon: EyeIcon, label: 'Preview', color: 'text-gray-600' },
  { Icon: DownloadIcon, label: 'Download', color: 'text-gray-600' },
  { Icon: LinkIcon, label: 'Share Link', color: 'text-gray-600' },
  { Icon: ShareIcon, label: 'Share', color: 'text-gray-600' },
  { Icon: StarIcon, label: 'Premium', color: 'text-orange-500' },
];

export default function RightSidebar({ onPreview, onDownload, onShareLink, onShare, onPremium }: RightSidebarProps) {
  const handlers: Record<string, () => void> = {
    Preview: onPreview,
    Download: onDownload,
    'Share Link': onShareLink,
    Share: onShare,
    Premium: onPremium,
  };

  return (
    <aside className="flex flex-col items-center gap-2 py-4 px-1 bg-white border-l border-gray-200 w-14 h-full overflow-y-auto shrink-0">
      {SIDEBAR_ACTIONS.map(({ Icon, label, color }) => (
        <button
          key={label}
          title={label}
          type="button"
          onClick={handlers[label]}
          className={`w-10 h-10 flex items-center justify-center rounded-xl hover:bg-gray-100 transition-colors ${color}`}
        >
          <Icon />
        </button>
      ))}
    </aside>
  );
}
