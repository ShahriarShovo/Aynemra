"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { fetchClient } from "@/lib/apiClient";

// Mock Data
const mockResumes = [
  {
    id: "1",
    title: "Senior Product Manager - Google",
    updatedAt: "Updated 2 hours ago",
    thumbnail: "/landing_page/templates/template-1.png",
    completeness: 100
  },
  {
    id: "2",
    title: "Startup Advisor & Consultant",
    updatedAt: "Updated 3 days ago",
    thumbnail: "/landing_page/templates/template-2.png",
    completeness: 85
  }
];

const PlusIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

const MoreVerticalIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="1" />
    <circle cx="12" cy="5" r="1" />
    <circle cx="12" cy="19" r="1" />
  </svg>
);

const DownloadIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

export default function DashboardPage() {
  const router = useRouter();
  const [draftResume, setDraftResume] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const initDashboard = async () => {
      // 1. Check for Token
      const token = localStorage.getItem('access_token');
      if (!token) {
        router.push('/login');
        return;
      }

      // 2. Fetch Real Profile Data
      try {
        const profile = await fetchClient<any>('accounts/profile/');
        setUserProfile(profile);
      } catch (error: any) {
        console.error("Failed to fetch profile", error);
        
        // ONLY kick them out if the backend specifically says the token is invalid (401)
        // Otherwise (like a CORS error), just show an error message and keep them on the page.
        if (error.message.includes('401') || error.message.includes('credentials')) {
           localStorage.removeItem('access_token');
           router.push('/login');
           return;
        } else {
           setErrorMsg(error.message);
        }
      }

      // 3. Check for Draft Resume (Your existing logic)
      try {
        const savedData = localStorage.getItem('t1-resume-data');
        if (savedData) {
          const parsed = JSON.parse(savedData);
          const name = parsed?.contactInfo?.name;
          const jobTitle = parsed?.contactInfo?.title || "Draft Resume";

          setDraftResume({
            id: "template-1",
            title: name ? `${name} - ${jobTitle}` : "My Work-in-Progress Resume",
            updatedAt: "Updated just now",
            thumbnail: "/landing_page/templates/template-1.png",
            completeness: name ? 45 : 10
          });
        }
      } catch (e) {
        // ignore
      }

      setIsLoading(false);
    };

    initDashboard();
  }, [router]);

  const allResumes = draftResume ? [draftResume, ...mockResumes] : mockResumes;

  if (isLoading) {
    return <div className="p-10 text-center text-gray-500">Loading your dashboard...</div>;
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10">
        <div>
          {/* Show their real name! */}
          <h1 className="text-3xl font-extrabold text-brand-charcoal tracking-tight mb-1 font-heading">
            Welcome, {userProfile?.full_name || "User"}!
          </h1>
          <p className="text-gray-500 text-sm">Manage and edit your professional resumes.</p>
        </div>
      </div>

      {/* Grid Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {/* Existing Resumes */}
        {allResumes.map((resume, idx) => (
          <div key={`${resume.id}-${idx}`} className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow group flex flex-col relative">

            {/* Draft Badge (if applicable) */}
            {resume.id === 'template-1' && (
              <div className="absolute top-3 left-3 z-10 bg-brand-purple text-white text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-md">
                In Progress
              </div>
            )}

            {/* Thumbnail Area */}
            <div className="relative aspect-[1/1.2] bg-gray-100 overflow-hidden border-b border-gray-100">
              <Image
                src={resume.thumbnail}
                alt={resume.title}
                fill
                className="object-cover object-top transition-transform duration-500 group-hover:scale-105"
                unoptimized
              />
              {/* Overlay Actions */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-sm">
                <Link href={`/builder/${resume.id}`} className="bg-white text-brand-charcoal font-bold px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors text-sm shadow-lg">
                  Edit
                </Link>
                <button className="bg-brand-charcoal/80 text-white font-bold p-2 rounded-lg hover:bg-black transition-colors shadow-lg">
                  <DownloadIcon />
                </button>
              </div>
            </div>

            {/* Meta Area */}
            <div className="p-4 flex flex-col flex-grow">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-brand-charcoal text-sm leading-tight line-clamp-2">{resume.title}</h3>
                <button className="text-gray-400 hover:text-gray-800 transition-colors p-1 -mr-2">
                  <MoreVerticalIcon />
                </button>
              </div>
              <div className="mt-auto pt-3">
                <p className="text-[11px] font-medium text-gray-400 mb-2">{resume.updatedAt}</p>

                {/* Completeness Bar */}
                <div className="flex items-center gap-2">
                  <div className="flex-grow h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${resume.completeness === 100 ? 'bg-brand-green' : 'bg-brand-purple'}`}
                      style={{ width: `${resume.completeness}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-gray-500">{resume.completeness}%</span>
                </div>
              </div>
            </div>
          </div>
        ))}

      </div>
    </div>
  );
}
