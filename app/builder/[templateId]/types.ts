// ─── Resume Builder Shared Types ───────────────────────────────────────────

// SectionId is a string to allow dynamic custom sections
export type SectionId = string;

export interface ExperienceEntry {
  id: string;
  company: string;
  title: string;
  location: string;
  datePeriod: string;
  bullets: string[];
}

export interface EducationEntry {
  id: string;
  school: string;
  degree: string;
  location: string;
  datePeriod: string;
}

export interface AchievementEntry {
  id: string;
  title: string;
  description: string;
}

export interface CertificationEntry {
  id: string;
  courseTitle: string;
  institution: string;
}

export interface ProjectEntry {
  id: string;
  name: string;
  location: string;
  datePeriod: string;
  outcome: string;
}

export interface SkillGroup {
  id: string;
  label: string;
  skills: string[];
}

export interface ResumeData {
  header: {
    name: string;
    role: string;
    email: string;
    phone: string;
    linkedin: string;
    extraLink: string;
    location: string;
    extraField: string;
    dateOfBirth: string;
    nationality: string;
    photoUrl?: string | null;
  };
  headerSettings: {
    title: boolean;
    phone: boolean;
    link: boolean;
    extraLink: boolean;
    email: boolean;
    location: boolean;
    uppercaseName: boolean;
    photo: boolean;
    extraField: boolean;
    dateOfBirth: boolean;
    nationality: boolean;
  };
  summary: string;
  experience: ExperienceEntry[];
  education: EducationEntry[];
  keyAchievements: AchievementEntry[];
  skills: string[];
  skillGroups: SkillGroup[];
  certification: CertificationEntry[];
  projects: ProjectEntry[];
}

export interface Section {
  id: SectionId;
  label: string;
  locked?: boolean;
}
