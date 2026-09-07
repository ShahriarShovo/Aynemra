'use client';
import React from 'react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (type: string, title: string) => void;
}

const SECTIONS = [
  { type: 'custom', title: 'Custom', desc: 'Inspired & Challenged' },
  { type: 'skills', title: 'Languages', desc: 'English, Spanish' },
  { type: 'custom', title: 'Strengths', desc: 'Go-getter, Team player' },
  { type: 'experience', title: 'Volunteering', desc: 'Executive Member' },
  { type: 'skills', title: 'Industry Expertise', desc: 'Leadership, Management' },
  { type: 'custom', title: 'Interests', desc: 'Reading, Coding' },
  { type: 'custom', title: 'My time', desc: 'Designing, Drawing' },
  { type: 'custom', title: 'Find me online', desc: 'LinkedIn, GitHub' },
  { type: 'certification', title: 'Certifications', desc: 'Google Analytics Qualification' },
  { type: 'keyAchievements', title: 'Awards', desc: "Dean's List" },
  { type: 'custom', title: 'References', desc: 'Thomas Brown' },
  { type: 'custom', title: 'My Life Philosophy', desc: 'Then they laugh at you...' },
  { type: 'projects', title: 'Publications', desc: 'Dublin 101' },
  { type: 'custom', title: 'Books', desc: 'Finding Your Element' },
  { type: 'experience', title: 'Additional Experience', desc: 'Deputy Finance Director' },
  { type: 'skills', title: 'Additional Skills', desc: 'ReactJS, NodeJS' },
  { type: 'projects', title: 'Additional Publications', desc: 'Dublin Globe' },
  { type: 'custom', title: 'Signature', desc: 'Your Signature' },
];

export default function AddSectionModal({ isOpen, onClose, onAdd }: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-900/40 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="bg-white rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col relative"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div className="w-full text-center">
            <h2 className="text-2xl font-bold text-gray-800">Add a new section</h2>
            <p className="text-sm text-gray-500 mt-1">Click on a section to add it to your resume</p>
          </div>
          <button onClick={onClose} className="absolute right-6 top-6 text-gray-400 hover:text-gray-600 transition-colors text-2xl font-light">✕</button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
            {SECTIONS.map((sec, i) => (
              <div 
                key={i} 
                className="group relative bg-white border border-gray-200 rounded-lg p-5 h-36 flex flex-col justify-between cursor-pointer hover:border-[#6B5EE1] hover:shadow-md transition-all overflow-hidden"
              >
                {/* Visual placeholder background to simulate resume content */}
                <div className="absolute inset-x-0 top-0 h-16 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMCIgaGVpZ2h0PSIyMCI+CjxwYXRoIGQ9Ik0wIDEwaDIwdjFIMHoiIGZpbGw9IiNlNWU3ZWIiLz4KPC9zdmc+')] [mask-image:linear-gradient(to_bottom,white,transparent)] opacity-50" />
                
                <div className="relative z-10">
                  <h3 className="font-bold text-[13px] text-gray-800 uppercase tracking-wider mb-1 border-b-2 border-brand-green/30 inline-block pb-0.5">{sec.title}</h3>
                  <p className="text-[10px] text-gray-500 truncate mt-2">{sec.desc}</p>
                </div>
                
                <div className="relative z-10 self-end">
                  <span className="text-[10px] font-semibold text-gray-300 group-hover:text-[#6B5EE1] transition-colors">{sec.title}</span>
                </div>
                
                {/* Hover overlay with button */}
                <div className="absolute inset-0 bg-[#3a3556]/50 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-20">
                  <button 
                    onClick={(e) => { e.stopPropagation(); onAdd(sec.type, sec.title); }}
                    className="bg-[#6B5EE1] hover:bg-[#5a4ec4] text-white px-5 py-2.5 rounded text-sm font-bold shadow-xl transform translate-y-2 group-hover:translate-y-0 transition-all"
                  >
                    Add to Resume
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="p-4 border-t border-gray-100 text-center bg-white rounded-b-lg">
          <button className="text-[#6B5EE1] font-semibold text-sm hover:underline">Show used sections ⌄</button>
        </div>
      </div>
    </div>
  );
}
