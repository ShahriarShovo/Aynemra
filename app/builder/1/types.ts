// ─── Template 1 – Two-Column Resume Builder Types ───────────────────────────

export interface ExperienceEntry {
  id: string; company: string; title: string; datePeriod: string; bullets: string[];
}
export interface EducationEntry {
  id: string; school: string; degree: string; datePeriod: string; bullets: string[];
}
export interface SkillEntry { id: string; label: string; level: number; }
export interface LanguageEntry { id: string; label: string; level: number; }
export interface HobbyEntry { id: string; label: string; }
export interface ContactField { id: string; icon: string; value: string; label: string; }
export interface CustomSectionEntry { id: string; title: string; subtitle?: string; datePeriod?: string; bullets: string[]; }
export interface CustomSection { id: string; label: string; entries: CustomSectionEntry[]; }

export interface T1ResumeData {
  photoUrl: string | null;
  name: string;
  role: string;
  contactFields: ContactField[];
  skills: SkillEntry[];
  languages: LanguageEntry[];
  hobbies: HobbyEntry[];
  sidebarSections: string[]; // ordered sidebar section ids beyond contact
  summary: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  keyAchievements: { id: string; title: string; description: string }[];
  certification: { id: string; courseTitle: string; institution: string }[];
  mainSections: string[]; // ordered main section ids: 'summary','experience','education', 'keyAchievements', 'certification', custom ids
  customSections: CustomSection[];
  sectionLabels: Record<string, string>;
  headerSettings: {
    photo: boolean;
    name: boolean;
    role: boolean;
  };
}

export interface T1DesignSettings {
  sidebarColor: string;
  accentColor: string;
  fontFamily: string;
  fontSize: number;
  pageMargins: number;
  sectionSpacing: number;
  lineHeight: number;
  backgroundPattern: string;
  signatureUrl: string | null;
  showBranding: boolean;
}
