'use client';
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';

const CrownIcon = () => (
  <svg className="w-full h-full drop-shadow-sm" fill="currentColor" viewBox="0 0 24 24">
    <path d="M2 19h20v2H2v-2zm1.6-9l2.7 6h11.4l2.7-6-4.5 2.5-3.9-6.3-3.9 6.3-4.5-2.5z" />
  </svg>
);

type CardProps = { onClick: () => void; isUsed: boolean; label: string; accentColor?: string };

const SectionCard = ({
  headerTitle,
  children,
  onClick,
  isUsed,
  label,
  showOverlay = false,
  accentColor = '#000000',
}: CardProps & {
  headerTitle: string;
  children: React.ReactNode;
  showOverlay?: boolean;
}) => {
  return (
    <button
      onClick={onClick}
      className={`group text-left focus:outline-none ${isUsed ? 'opacity-60 cursor-not-allowed' : 'hover:-translate-y-0.5'}`}
      disabled={isUsed}
    >
      <div
        className={`relative bg-white rounded-md overflow-hidden transition-all duration-200 ${isUsed ? '' : 'group-hover:shadow-lg focus-within:ring-2'}`}
        style={{
          border: '1px solid #E5E7EB',
          width: 360,
          height: 180,
          position: 'relative',
          padding: '16px',
          ...(isUsed ? {} : { '--tw-ring-color': accentColor } as any)
        }}
      >
        <div className="absolute inset-0 z-0 pointer-events-none w-full h-full" />
        {isUsed && (
          <div className="absolute top-2 left-2 z-20 bg-gray-800 text-white text-[10px] px-2 py-0.5 rounded font-medium shadow-sm">Used</div>
        )}
        
        <div className="relative z-10 h-full overflow-hidden">
          <div className="mb-3">
            <h3 className="text-[14px] font-bold tracking-wide uppercase" style={{ color: accentColor }}>
              {headerTitle}
            </h3>
            <div className="border-b-2 w-full mt-1" style={{ borderColor: accentColor }}></div>
          </div>
          
          <div className="text-gray-700 text-[14px]">
            {children}
          </div>
        </div>
        
        <div
          className="absolute bottom-1.5 right-1.5 pointer-events-none z-10"
          style={{ width: 16, height: 16, color: '#f59e0b' }}
        >
          <CrownIcon />
        </div>

        {showOverlay && (
          <div className="absolute inset-0 bg-gray-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none z-30">
            <div className="bg-purple-600 text-white px-4 py-2 rounded-full text-[14px] font-medium pointer-events-none">
              Add to Resume
            </div>
          </div>
        )}
      </div>
      <div className="text-center mt-3 text-[14px] font-semibold text-gray-700 group-hover:text-gray-900">
        {label}
      </div>
    </button>
  );
};

// --- Group A: Text & List Based ---
const CustomCard = (props: CardProps) => (
  <SectionCard headerTitle="CUSTOM TITLE" {...props}>
    <div className="flex justify-between items-center mb-1">
      <div className="flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        <span className="font-bold">Inspired & Challenged</span>
      </div>
      <div className="flex items-center gap-1 text-[12px] text-gray-500">
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
        01/2023 - Present
      </div>
    </div>
    <p className="text-[12px] text-gray-600">Created innovative solutions for complex problems.</p>
    <div className="border-t border-dotted border-gray-300 my-2"></div>
    <div className="flex justify-between items-center mb-1">
      <div className="flex items-center gap-2">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        <span className="font-bold">Inspired & Challenged</span>
      </div>
      <div className="flex items-center gap-1 text-[12px] text-gray-500">
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
        01/2021 - 12/2022
      </div>
    </div>
    <p className="text-[12px] text-gray-600">Led a team of developers.</p>
  </SectionCard>
);

const ProjectsCard = (props: CardProps) => (
  <SectionCard headerTitle="PROJECTS" {...props}>
    <div className="font-bold mb-1 text-[14px]">Tesla Model S for Kids</div>
    <ul className="list-disc list-inside text-[12px] text-gray-600 space-y-1">
      <li>Designed a battery management system.</li>
      <li>Improved efficiency by 20%.</li>
    </ul>
  </SectionCard>
);

const StrengthsCard = (props: CardProps) => (
  <SectionCard headerTitle="STRENGTHS" {...props}>
    <div className="flex gap-2 mb-2">
      <svg className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
      <div>
        <div className="font-bold text-[14px]">Go-getter</div>
        <div className="text-[12px] text-gray-600">Always looking for new challenges.</div>
      </div>
    </div>
    <div className="flex gap-2">
      <svg className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
      <div>
        <div className="font-bold text-[14px]">Problem Solver</div>
        <div className="text-[12px] text-gray-600">Finding creative solutions.</div>
      </div>
    </div>
  </SectionCard>
);

const VolunteeringCard = (props: CardProps) => (
  <SectionCard headerTitle="VOLUNTEERING" {...props}>
    <div className="flex items-center gap-2">
      <span className="font-bold text-[14px]">Executive Member</span>
      <span className="text-gray-400">|</span>
      <span className="font-bold text-[14px]">AIESEC</span>
    </div>
    <div className="flex items-center gap-3 text-[12px] text-gray-500 my-1">
      <div className="flex items-center gap-1">
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        New York
      </div>
      <div className="flex items-center gap-1">
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>
        2020 - 2021
      </div>
    </div>
    <p className="text-[12px] text-gray-600 mt-2">Organized local community events.</p>
  </SectionCard>
);

const AdditionalExperienceCard = (props: CardProps) => (
  <SectionCard headerTitle="ADDITIONAL EXPERIENCE" {...props}>
    <div className="font-bold text-[14px]">Freelance Web Developer</div>
    <div className="text-[12px] text-gray-500 mb-1">Remote | 2018 - 2020</div>
    <ul className="list-disc list-inside text-[12px] text-gray-600 space-y-1">
      <li>Built responsive websites for clients.</li>
      <li>Maintained server infrastructure.</li>
    </ul>
  </SectionCard>
);

// --- Group B: Data & Visuals ---
const IndustryExpertiseCard = (props: CardProps) => (
  <SectionCard headerTitle="INDUSTRY EXPERTISE" {...props}>
    <div className="mb-3">
      <div className="flex justify-between text-[12px] mb-1">
        <span>Leadership</span>
      </div>
      <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
        <div className="bg-blue-500 h-full" style={{ width: '85%' }}></div>
      </div>
    </div>
    <div>
      <div className="flex justify-between text-[12px] mb-1">
        <span>Management</span>
      </div>
      <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
        <div className="bg-blue-500 h-full" style={{ width: '70%' }}></div>
      </div>
    </div>
  </SectionCard>
);

const MyTimeCard = (props: CardProps) => (
  <SectionCard headerTitle="MY TIME" {...props}>
    <div className="flex items-center gap-6 mt-1">
      <div className="w-16 h-16 flex-shrink-0 relative">
        <svg viewBox="0 0 36 36" className="w-full h-full transform -rotate-90">
          <circle cx="18" cy="18" r="15.91549430918954" fill="transparent" stroke="#E5E7EB" strokeWidth="4" />
          <circle cx="18" cy="18" r="15.91549430918954" fill="transparent" stroke="#3B82F6" strokeWidth="4" strokeDasharray="40 60" strokeDashoffset="0" className="transition-all duration-1000 ease-out" />
          <circle cx="18" cy="18" r="15.91549430918954" fill="transparent" stroke="#10B981" strokeWidth="4" strokeDasharray="25 75" strokeDashoffset="-40" className="transition-all duration-1000 ease-out" />
        </svg>
      </div>
      <div className="text-[12px] space-y-2">
        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-blue-500"></div> Designing</div>
        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-green-500"></div> Drawing</div>
        <div className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-gray-200"></div> Coding</div>
      </div>
    </div>
  </SectionCard>
);

const AwardsCard = (props: CardProps) => (
  <SectionCard headerTitle="AWARDS" {...props}>
    <div className="flex gap-2">
      <svg className="w-4 h-4 text-blue-500 flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 2a8 8 0 100 16 8 8 0 000-16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd"></path></svg>
      <div>
        <div className="font-bold text-[14px]">Dean's List</div>
        <div className="text-[12px] text-gray-500">Cornell School of Engineering</div>
      </div>
    </div>
  </SectionCard>
);

// --- Group C: Grids & Media ---
const FindMeOnlineCard = (props: CardProps) => (
  <SectionCard headerTitle="FIND ME ONLINE" {...props}>
    <div className="flex gap-6 mt-2">
      <div className="flex items-center gap-2 text-[12px]">
        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"></path></svg>
        username
      </div>
      <div className="flex items-center gap-2 text-[12px]">
        <svg className="w-4 h-4 text-blue-700" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"></path></svg>
        username
      </div>
    </div>
  </SectionCard>
);

const CertificationsCard = (props: CardProps) => (
  <SectionCard headerTitle="CERTIFICATIONS" {...props}>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <div className="font-bold text-[12px]">Google Analytics</div>
        <div className="text-[12px] text-gray-500">Individual Qualification</div>
        <div className="text-[12px] text-gray-400">Google</div>
      </div>
      <div>
        <div className="font-bold text-[12px]">AWS Certified</div>
        <div className="text-[12px] text-gray-500">Solutions Architect</div>
        <div className="text-[12px] text-gray-400">Amazon</div>
      </div>
    </div>
  </SectionCard>
);

const ReferencesCard = (props: CardProps) => (
  <SectionCard headerTitle="REFERENCES" {...props}>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <div className="font-bold text-[12px]">Thomas Brown</div>
        <div className="text-[10px] text-gray-500">t.brown@example.com</div>
        <div className="text-[10px] text-gray-500">+1 234 567 890</div>
      </div>
    </div>
  </SectionCard>
);

const PublicationsCard = (props: CardProps) => (
  <SectionCard headerTitle="PUBLICATIONS" {...props}>
    <div className="font-bold text-[14px]">Dublin 101</div>
    <div className="italic text-[12px] mb-1">Dublin Globe</div>
    <div className="flex gap-3 text-[12px] text-gray-500 mb-1">
      <div className="flex items-center gap-1">
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.243-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
        2022
      </div>
      <div className="flex items-center gap-1">
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9"></path></svg>
        Link
      </div>
    </div>
    <p className="text-[12px] text-gray-600">An overview of living in Dublin.</p>
  </SectionCard>
);

const BooksCard = (props: CardProps) => (
  <SectionCard headerTitle="BOOKS" {...props} showOverlay={true}>
    <div className="flex gap-3">
      <div className="w-12 h-16 bg-gray-200 rounded shadow-sm overflow-hidden border border-gray-300">
        <img src="https://images.unsplash.com/photo-1544947950-fa07a98d237f?q=80&w=100&auto=format&fit=crop" alt="Book 1" className="w-full h-full object-cover" />
      </div>
      <div className="w-12 h-16 bg-gray-200 rounded shadow-sm overflow-hidden border border-gray-300">
        <img src="https://images.unsplash.com/photo-1589829085413-56de8ae18c73?q=80&w=100&auto=format&fit=crop" alt="Book 2" className="w-full h-full object-cover" />
      </div>
    </div>
  </SectionCard>
);

// --- Group D: Skills & Tags ---
const AdditionalSkillsCard = (props: CardProps) => (
  <SectionCard headerTitle="ADDITIONAL SKILLS" {...props}>
    <div className="font-medium text-[12px] mb-2">Frontend</div>
    <div className="flex flex-wrap gap-2">
      <span className="bg-gray-100 rounded px-2 py-1 text-[12px] text-gray-700">React</span>
      <span className="bg-gray-100 rounded px-2 py-1 text-[12px] text-gray-700">Next.js</span>
      <span className="bg-gray-100 rounded px-2 py-1 text-[12px] text-gray-700">Tailwind CSS</span>
    </div>
  </SectionCard>
);

// --- Group E: Special ---
const SignatureCard = (props: CardProps) => (
  <SectionCard headerTitle="CUSTOM TITLE" {...props}>
    <div className="text-center text-3xl py-2" style={{ fontFamily: '"Dancing Script", cursive' }}>
      Your Signature
    </div>
  </SectionCard>
);


interface AddSectionModalT1Props {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (type: string, title: string) => void;
  usedSectionLabels?: string[];
  accentColor?: string;
}

export default function AddSectionModalT1({ isOpen, onClose, onAdd, usedSectionLabels = [], accentColor = '#6B5EE1' }: AddSectionModalT1Props) {
  const [showUsed, setShowUsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!mounted || typeof document === 'undefined' || !isOpen) return null;

  const sections = [
    { type: 'custom', title: 'Custom Title', Component: CustomCard },
    { type: 'projects', title: 'Projects', Component: ProjectsCard },
    { type: 'strengths', title: 'Strengths', Component: StrengthsCard },
    { type: 'volunteering', title: 'Volunteering', Component: VolunteeringCard },
    { type: 'additionalExperience', title: 'Additional Experience', Component: AdditionalExperienceCard },
    { type: 'industryExpertise', title: 'Industry Expertise', Component: IndustryExpertiseCard },
    { type: 'myTime', title: 'My time', Component: MyTimeCard },
    { type: 'awards', title: 'Awards', Component: AwardsCard },
    { type: 'findMeOnline', title: 'Find me online', Component: FindMeOnlineCard },
    { type: 'certifications', title: 'Certifications', Component: CertificationsCard },
    { type: 'references', title: 'References', Component: ReferencesCard },
    { type: 'publications', title: 'Publications', Component: PublicationsCard },
    { type: 'books', title: 'Books', Component: BooksCard },
    { type: 'additionalSkills', title: 'Additional Skills', Component: AdditionalSkillsCard },
    { type: 'signature', title: 'Signature', Component: SignatureCard },
  ];

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto"
      style={{ background: 'rgba(15, 15, 25, 0.55)' }}
      onClick={onClose}
    >
      <div
        className="relative bg-white shadow-2xl"
        style={{
          width: 'min(1240px, calc(100vw - 48px))',
          margin: '40px auto',
          borderRadius: '8px',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 z-10 w-9 h-9 rounded-full flex items-center justify-center text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors text-xl font-light"
          aria-label="Close"
        >
          ✕
        </button>

        {/* Header */}
        <div className="pt-10 pb-6 px-10 text-center">
          <h2 className="text-[28px] font-semibold text-gray-800 tracking-tight">
            Add a new section
          </h2>
          <p className="text-[14px] text-gray-500 mt-2">
            Click on a section to add it to your resume
          </p>
        </div>

        {/* Grid Container */}
        <div
          className="px-6 pb-10"
          style={{
            overflowX: 'auto',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 360px)',
              gap: '36px 24px',
              justifyContent: 'center',
              minWidth: 1128,
              margin: '0 auto',
            }}
          >
            {sections.map(({ type, title, Component }, index) => {
              const isUsed = usedSectionLabels.some(l => l.toLowerCase() === title.toLowerCase());
              if (isUsed && !showUsed) return null;
              
              return (
                <Component key={`${type}-${index}`} onClick={() => onAdd(type, title)} isUsed={isUsed} label={title} accentColor={accentColor} />
              );
            })}
          </div>
        </div>

        {/* Footer link */}
        <div className="pb-8 text-center">
          <button
            onClick={() => setShowUsed(!showUsed)}
            className="text-[13px] font-medium hover:underline"
            style={{ color: accentColor }}
          >
            Show used sections {showUsed ? '▴' : '▾'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
