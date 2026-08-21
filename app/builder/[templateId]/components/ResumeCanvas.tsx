'use client';
import React, { useState } from 'react';
import { ResumeData } from '../types';
import {
  Editable, SectionHeading, SectionToolbar, Toggle, SettingsIcon,
} from './BuilderUI';
import HeaderSettingsPanel from './HeaderSettingsPanel';
import { nanoid } from 'nanoid';

// ─── Icons local to canvas ──────────────────────────────────────────────────
const CameraIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
    <circle cx="12" cy="13" r="4"/>
  </svg>
);

// ─── Props ──────────────────────────────────────────────────────────────────
interface ResumeCanvasProps {
  data: ResumeData;
  sectionOrder: string[];
  activeSection: string | null;
  onSectionClick: (id: string) => void;
  onChange: (data: ResumeData) => void;
}

// ─── Main Component ─────────────────────────────────────────────────────────
export default function ResumeCanvas({
  data, sectionOrder, activeSection, onSectionClick, onChange,
}: ResumeCanvasProps) {
  const [showHeaderSettings, setShowHeaderSettings] = useState(false);

  // ─── Generic updater helpers ────────────────────────────────────────────
  const update = (partial: Partial<ResumeData>) => onChange({ ...data, ...partial });
  const updateHeader = (partial: Partial<ResumeData['header']>) =>
    update({ header: { ...data.header, ...partial } });
  const updateHeaderSetting = (key: keyof ResumeData['headerSettings'], value: boolean) =>
    update({ headerSettings: { ...data.headerSettings, [key]: value } });

  // ─── Section renderers ──────────────────────────────────────────────────
  const renderHeader = () => (
    <div
      className={`relative pb-3 mb-2 border-b border-gray-300 cursor-pointer group ${activeSection === 'header' ? 'ring-2 ring-brand-green ring-offset-2 rounded' : ''}`}
      onClick={() => onSectionClick('header')}
    >
      {/* Camera / Settings icons */}
      {activeSection === 'header' && (
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex gap-2 z-20">
          <button className="w-9 h-9 bg-white border border-gray-200 rounded-full shadow flex items-center justify-center text-gray-500 hover:text-gray-700 transition-colors">
            <CameraIcon />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setShowHeaderSettings(v => !v); }}
            className="w-9 h-9 bg-white border border-gray-200 rounded-full shadow flex items-center justify-center text-brand-green hover:text-green-600 transition-colors"
          >
            <SettingsIcon />
          </button>
          {showHeaderSettings && (
            <HeaderSettingsPanel
              settings={data.headerSettings}
              onChange={updateHeaderSetting}
              onClose={() => setShowHeaderSettings(false)}
            />
          )}
        </div>
      )}

      <div className="text-center">
        <Editable
          value={data.header.name}
          onChange={(v) => updateHeader({ name: v })}
          placeholder="YOUR NAME"
          className={`block text-[22px] font-bold text-gray-800 ${data.headerSettings.uppercaseName ? 'uppercase tracking-widest' : ''}`}
        />
        {data.headerSettings.title && (
          <Editable
            value={data.header.role}
            onChange={(v) => updateHeader({ role: v })}
            placeholder="The role you are applying for?"
            className="block text-[11px] text-gray-500 mt-0.5"
          />
        )}
        <div className="flex justify-center items-center gap-2 mt-1 flex-wrap">
          {data.headerSettings.email && (
            <Editable value={data.header.email} onChange={(v) => updateHeader({ email: v })} placeholder="Email" className="text-[10px] text-gray-500" />
          )}
          {data.headerSettings.link && (
            <>
              <span className="text-[10px] text-gray-400">·</span>
              <Editable value={data.header.linkedin} onChange={(v) => updateHeader({ linkedin: v })} placeholder="LinkedIn/Portfolio" className="text-[10px] text-gray-500" />
            </>
          )}
          {data.headerSettings.location && (
            <>
              <span className="text-[10px] text-gray-400">·</span>
              <Editable value={data.header.location} onChange={(v) => updateHeader({ location: v })} placeholder="Location" className="text-[10px] text-gray-500" />
            </>
          )}
        </div>
      </div>
    </div>
  );

  const renderSummary = () => (
    <div
      className={`mb-3 cursor-pointer rounded ${activeSection === 'summary' ? 'ring-2 ring-brand-green ring-offset-1' : ''}`}
      onClick={() => onSectionClick('summary')}
    >
      <SectionHeading>Summary</SectionHeading>
      {activeSection === 'summary' && (
        <SectionToolbar
          label="Summary"
          onAddEntry={() => {}}
          onDelete={() => {}}
          onSettings={() => {}}
          showCalendar={false}
        />
      )}
      <Editable
        value={data.summary}
        onChange={(v) => update({ summary: v })}
        placeholder="Briefly explain why you're a great fit for the role - use the AI assistant to tailor this summary for each job posting."
        multiline
        className="block text-[10px] text-gray-400 leading-relaxed w-full min-h-[28px]"
      />
    </div>
  );

  const renderExperience = () => (
    <div
      className={`mb-3 cursor-pointer rounded ${activeSection === 'experience' ? 'ring-2 ring-brand-green ring-offset-1' : ''}`}
      onClick={() => onSectionClick('experience')}
    >
      <SectionHeading>Experience</SectionHeading>
      {activeSection === 'experience' && (
        <SectionToolbar
          label="Experience"
          onAddEntry={() => {
            const newEntry = { id: nanoid(), company: 'Company Name', title: 'Title', location: 'Location', datePeriod: 'Date period', bullets: ['Highlight your accomplishments, using numbers if possible.'] };
            update({ experience: [...data.experience, newEntry] });
          }}
          onDelete={() => {}}
          onSettings={() => {}}
        />
      )}
      {data.experience.map((exp, i) => (
        <div
          key={exp.id}
          className={`mb-2.5 p-1.5 rounded transition-colors ${activeSection === 'experience' && i === 0 ? 'border border-brand-green/60 bg-green-50/30' : ''}`}
        >
          <div className="flex justify-between items-start">
            <Editable value={exp.company} onChange={(v) => { const e = [...data.experience]; e[i] = { ...e[i], company: v }; update({ experience: e }); }} className="text-[11px] font-bold text-gray-700 block" placeholder="Company Name" />
            <Editable value={exp.location} onChange={(v) => { const e = [...data.experience]; e[i] = { ...e[i], location: v }; update({ experience: e }); }} className="text-[10px] text-gray-500 block" placeholder="Location" />
          </div>
          <div className="flex justify-between items-start">
            <Editable value={exp.title} onChange={(v) => { const e = [...data.experience]; e[i] = { ...e[i], title: v }; update({ experience: e }); }} className="text-[10px] text-brand-green font-semibold block" placeholder="Title" />
            <Editable value={exp.datePeriod} onChange={(v) => { const e = [...data.experience]; e[i] = { ...e[i], datePeriod: v }; update({ experience: e }); }} className="text-[10px] text-gray-500 block" placeholder="Date period" />
          </div>
          {exp.bullets.map((b, bi) => (
            <div key={bi} className="flex items-start gap-1 mt-0.5">
              <span className="text-[10px] text-gray-500 mt-0.5">•</span>
              <Editable value={b} onChange={(v) => { const e = [...data.experience]; e[i].bullets[bi] = v; update({ experience: e }); }} multiline className="text-[10px] text-gray-500 flex-1" placeholder="Highlight your accomplishments, using numbers if possible." />
            </div>
          ))}
        </div>
      ))}
    </div>
  );

  const renderEducation = () => (
    <div
      className={`mb-3 cursor-pointer rounded ${activeSection === 'education' ? 'ring-2 ring-brand-green ring-offset-1' : ''}`}
      onClick={() => onSectionClick('education')}
    >
      {activeSection === 'education' && (
        <SectionToolbar
          label="Education"
          onAddEntry={() => {
            const newEntry = { id: nanoid(), school: 'School or University', degree: 'Degree and Field of Study', location: 'Location', datePeriod: 'Date period' };
            update({ education: [...data.education, newEntry] });
          }}
          onDelete={() => {}}
          onSettings={() => {}}
        />
      )}
      {data.education.map((edu, i) => (
        <div
          key={edu.id}
          className={`mb-2 p-1.5 rounded transition-colors ${activeSection === 'education' && i === 0 ? 'border border-brand-green/60 bg-green-50/30' : ''}`}
        >
          <div className="flex justify-between items-start">
            <Editable value={edu.school} onChange={(v) => { const e = [...data.education]; e[i] = { ...e[i], school: v }; update({ education: e }); }} className="text-[11px] text-gray-600 block" placeholder="School or University" />
            <Editable value={edu.location} onChange={(v) => { const e = [...data.education]; e[i] = { ...e[i], location: v }; update({ education: e }); }} className="text-[10px] text-gray-500 block" placeholder="Location" />
          </div>
          <div className="flex justify-between items-start">
            <Editable value={edu.degree} onChange={(v) => { const e = [...data.education]; e[i] = { ...e[i], degree: v }; update({ education: e }); }} className="text-[10px] text-brand-green font-semibold block" placeholder="Degree and Field of Study" />
            <Editable value={edu.datePeriod} onChange={(v) => { const e = [...data.education]; e[i] = { ...e[i], datePeriod: v }; update({ education: e }); }} className="text-[10px] text-gray-500 block" placeholder="Date period" />
          </div>
        </div>
      ))}
    </div>
  );

  const renderKeyAchievements = () => (
    <div
      className={`mb-3 cursor-pointer rounded ${activeSection === 'keyAchievements' ? 'ring-2 ring-brand-green ring-offset-1' : ''}`}
      onClick={() => onSectionClick('keyAchievements')}
    >
      <SectionHeading>Key Achievements</SectionHeading>
      {activeSection === 'keyAchievements' && (
        <SectionToolbar
          label="Key Achievements"
          onAddEntry={() => {
            update({ keyAchievements: [...data.keyAchievements, { id: nanoid(), title: 'Your Achievement', description: 'Describe what you did and the impact it had.' }] });
          }}
          onDelete={() => {}}
          onSettings={() => {}}
          showCalendar={false}
        />
      )}
      <div className="grid grid-cols-3 gap-2">
        {data.keyAchievements.map((ach, i) => (
          <div key={ach.id} className="p-1">
            <Editable value={ach.title} onChange={(v) => { const a = [...data.keyAchievements]; a[i] = { ...a[i], title: v }; update({ keyAchievements: a }); }} className="text-[10px] font-bold text-gray-700 block" placeholder="Your Achievement" />
            <Editable value={ach.description} onChange={(v) => { const a = [...data.keyAchievements]; a[i] = { ...a[i], description: v }; update({ keyAchievements: a }); }} multiline className="text-[9px] text-gray-500 block leading-relaxed mt-0.5" placeholder="Describe what you did and the impact it had." />
          </div>
        ))}
      </div>
    </div>
  );

  const renderSkills = () => (
    <div
      className={`mb-3 cursor-pointer rounded ${activeSection === 'skills' ? 'ring-2 ring-brand-green ring-offset-1' : ''}`}
      onClick={() => onSectionClick('skills')}
    >
      <SectionHeading>Skills</SectionHeading>
      {activeSection === 'skills' && (
        <SectionToolbar
          label="Skills"
          onAddEntry={() => update({ skills: [...data.skills, 'New Skill'] })}
          onDelete={() => {}}
          onSettings={() => {}}
          showCalendar={false}
        />
      )}
      <div className="flex flex-wrap gap-1 py-1">
        {data.skills.map((skill, i) => (
          <Editable
            key={i}
            value={skill}
            onChange={(v) => { const s = [...data.skills]; s[i] = v; update({ skills: s }); }}
            className="text-[10px] text-gray-600 bg-gray-100 px-2 py-0.5 rounded"
            placeholder="Your Skill"
          />
        ))}
      </div>
    </div>
  );

  const renderCertification = () => (
    <div
      className={`mb-3 cursor-pointer rounded ${activeSection === 'certification' ? 'ring-2 ring-brand-green ring-offset-1' : ''}`}
      onClick={() => onSectionClick('certification')}
    >
      <SectionHeading>Certification</SectionHeading>
      {activeSection === 'certification' && (
        <SectionToolbar
          label="Certification"
          onAddEntry={() => {
            update({ certification: [...data.certification, { id: nanoid(), courseTitle: 'Course Title', institution: 'Which institution provided the course?' }] });
          }}
          onDelete={() => {}}
          onSettings={() => {}}
          showCalendar={false}
        />
      )}
      {data.certification.map((cert, i) => (
        <div key={cert.id} className="flex items-center gap-1 mb-1.5 text-[10px]">
          <Editable value={cert.courseTitle} onChange={(v) => { const c = [...data.certification]; c[i] = { ...c[i], courseTitle: v }; update({ certification: c }); }} className="text-brand-green font-semibold" placeholder="Course Title" />
          <span className="text-gray-400">—</span>
          <Editable value={cert.institution} onChange={(v) => { const c = [...data.certification]; c[i] = { ...c[i], institution: v }; update({ certification: c }); }} className="text-gray-500" placeholder="Which institution provided the course?" />
        </div>
      ))}
    </div>
  );

  const renderProjects = () => (
    <div
      className={`mb-3 cursor-pointer rounded ${activeSection === 'projects' ? 'ring-2 ring-brand-green ring-offset-1' : ''}`}
      onClick={() => onSectionClick('projects')}
    >
      <SectionHeading>Projects</SectionHeading>
      {activeSection === 'projects' && (
        <SectionToolbar
          label="Projects"
          onAddEntry={() => {
            update({ projects: [...data.projects, { id: nanoid(), name: 'Project Name', location: 'Location', datePeriod: 'Date period', outcome: 'What was a successful outcome?' }] });
          }}
          onDelete={() => {}}
          onSettings={() => {}}
        />
      )}
      {data.projects.map((proj, i) => (
        <div key={proj.id} className="mb-2">
          <div className="flex justify-between items-start">
            <Editable value={proj.name} onChange={(v) => { const p = [...data.projects]; p[i] = { ...p[i], name: v }; update({ projects: p }); }} className="text-[11px] text-gray-600 block" placeholder="Project Name" />
            <Editable value={proj.location} onChange={(v) => { const p = [...data.projects]; p[i] = { ...p[i], location: v }; update({ projects: p }); }} className="text-[10px] text-gray-500 block" placeholder="Location" />
          </div>
          <div className="flex justify-end">
            <Editable value={proj.datePeriod} onChange={(v) => { const p = [...data.projects]; p[i] = { ...p[i], datePeriod: v }; update({ projects: p }); }} className="text-[10px] text-gray-500 block" placeholder="Date period" />
          </div>
          <div className="flex items-start gap-1 mt-0.5">
            <span className="text-[10px] text-gray-500 mt-0.5">•</span>
            <Editable value={proj.outcome} onChange={(v) => { const p = [...data.projects]; p[i] = { ...p[i], outcome: v }; update({ projects: p }); }} multiline className="text-[10px] text-gray-500 flex-1" placeholder="What was a successful outcome?" />
          </div>
        </div>
      ))}
    </div>
  );

  const SECTION_RENDERERS: Record<string, () => React.ReactNode> = {
    header: renderHeader,
    summary: renderSummary,
    experience: renderExperience,
    education: renderEducation,
    keyAchievements: renderKeyAchievements,
    skills: renderSkills,
    certification: renderCertification,
    projects: renderProjects,
  };

  return (
    <div className="bg-white shadow-xl rounded-sm w-full" style={{ minHeight: '1100px' }}>
      <div className="px-10 py-10">
        {sectionOrder.map((id) => {
          const renderer = SECTION_RENDERERS[id];
          return renderer ? <div key={id}>{renderer()}</div> : null;
        })}
      </div>
      {/* Powered by footer */}
      <div className="border-t border-gray-100 px-10 py-3 flex justify-between items-center">
        <span className="text-[9px] text-gray-400">www.aynemra.com</span>
        <span className="text-[9px] text-gray-400">Powered by Aynemra</span>
      </div>
    </div>
  );
}
