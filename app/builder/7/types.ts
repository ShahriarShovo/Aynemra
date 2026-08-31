// ─── Template 7 – Single-Column Professional Resume Types ──────────────────

export interface T7ExpBulletSection {
  label: string;  // e.g. "Achievements" | "Responsibilities"
  bullets: string[];
}

export interface T7ExperienceEntry {
  id: string;
  title: string;
  company: string;
  companyIcon?: string; // URL or letter icon
  datePeriod: string;
  location: string;
  bulletSections: T7ExpBulletSection[]; // sub-sections like Achievements, Responsibilities
}

export interface T7EducationEntry {
  id: string;
  degree: string;
  school: string;
  year: string;   // e.g. "2018"
  gpa: string;    // e.g. "CGPA: 3.50/4"
}

export interface T7SkillColumn {
  id: string;
  skills: string[]; // bullet list per column
}

export interface T7LeadershipEntry {
  id: string;
  role: string;       // e.g. "Vice President"
  description: string; // e.g. "Production and Operations Club – ..."
}

export interface T7CustomSection {
  id: string;
  label: string;
  content: string; // freeform text / inline list
}

export interface T7UrlEntry {
  id: string;
  label: string;  // display text e.g. "portfolio.com"
  url: string;    // href e.g. "https://portfolio.com"
}

export interface T7ResumeData {
  photoUrl: string | null;
  name: string;
  role: string;
  phone: string;
  email: string;
  linkedin: string;
  location: string;
  summary: string;
  experience: T7ExperienceEntry[];
  education: T7EducationEntry[];
  coreSkillColumns: T7SkillColumn[]; // 3 columns of bulleted core skills
  technicalSkills: string;           // inline, separator-joined
  leadership: T7LeadershipEntry[];
  customSections: T7CustomSection[];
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
  urls: T7UrlEntry[];
}

export interface T7DesignSettings {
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
