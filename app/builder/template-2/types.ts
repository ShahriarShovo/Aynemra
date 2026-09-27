// ─── Template 7 – Single-Column Professional Resume Types ──────────────────

export interface T2ExpBulletSection {
  label: string;  // e.g. "Achievements" | "Responsibilities"
  bullets: string[];
}

export interface T2ExperienceEntry {
  id: string;
  title: string;
  company: string;
  companyIcon?: string; // URL or letter icon
  datePeriod: string;
  location: string;
  bulletSections: T2ExpBulletSection[]; // sub-sections like Achievements, Responsibilities
}

export interface T2EducationEntry {
  id: string;
  degree: string;
  school: string;
  year: string;   // e.g. "2018"
  gpa: string;    // e.g. "CGPA: 3.50/4"
}

export interface T2SkillColumn {
  id: string;
  skills: string[]; // bullet list per column
}

export interface T2LeadershipEntry {
  id: string;
  role: string;       // e.g. "Vice President"
  description: string; // e.g. "Production and Operations Club – ..."
}

export interface T2CustomSectionEntry {
  id: string;
  title: string;
  subtitle?: string;
  datePeriod?: string;
  icon?: string;
  bullets: string[];
}

import { CustomSectionFields } from '../template-3/types';

export interface T2CustomSection {
  id: string;
  label: string;
  fields?: CustomSectionFields;
  entries: T2CustomSectionEntry[];
}

export interface T2UrlEntry {
  id: string;
  label: string;  // display text e.g. "portfolio.com"
  url: string;    // href e.g. "https://portfolio.com"
}

export interface T2ResumeData {
  photoUrl: string | null;
  name: string;
  role: string;
  phone: string;
  email: string;
  linkedin: string;
  location: string;
  summary: string;
  experience: T2ExperienceEntry[];
  education: T2EducationEntry[];
  coreSkillColumns: T2SkillColumn[]; // 3 columns of bulleted core skills
  technicalSkills: string;           // inline, separator-joined
  leadership: T2LeadershipEntry[];
  customSections: T2CustomSection[];
  sectionOrder: string[];            // ids: 'experience'|'education'|'coreSkills'|'technicalSkills'|'leadership'|custom ids
  sectionLabels: Record<string, string>;
  headerSettings: {
    photo: boolean;
    phone: boolean;
    email: boolean;
    linkedin: boolean;
    location: boolean;
    role: boolean;
    urls: boolean;
  };
  urls: T2UrlEntry[];
}

export interface T2DesignSettings {
  accentColor: string;  // for section header bg and bold elements
  fontFamily: string;
  fontSize: number;     // 1-3
  pageMargins: number;  // 1-5
  sectionSpacing: number;
  lineHeight: number;
  backgroundPattern: string;
  signatureUrl: string | null;
  showBranding: boolean;
}
