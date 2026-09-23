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

export interface LanguageEntry {
  id: string;
  name: string;
  level: number;
  label: string;
}

export interface StrengthEntry {
  id: string;
  label: string;
  description: string;
}

export interface IndustryExpertiseEntry {
  id: string;
  label: string;
  level: number;
}

export interface InterestEntry {
  id: string;
  icon: string;
  text: string;
}

export interface VolunteeringEntry {
  id: string;
  organization: string;
  title: string;
  datePeriod: string;
  description: string;
}

export interface MyTimeEntry {
  id: string;
  label: string;
}

export interface SocialNetworkEntry {
  id: string;
  networkId: string;
  name: string;
  username: string;
}

export interface AwardEntry {
  id: string;
  title: string;
  issuer: string;
  date: string;
}

export interface ReferenceEntry {
  id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
}

export interface MyLifePhilosophyEntry {
  id: string;
  quote: string;
  author: string;
}

export interface PublicationEntry {
  id: string;
  company: string;      // Publishing Company / Journal
  url: string;
  datePeriod: string;
  articleName: string;
  authors: string;
  description: string;
}

export interface BookEntry {
  id: string;
  title: string;
  author: string;
  coverUrl?: string;
}

export interface AdditionalExperienceEntry {
  id: string;
  company: string;
  title: string;
  location: string;
  datePeriod: string;
  bullets: string[];
}
 
export interface AdditionalSkillEntry {
  id: string;
  label: string;      // category / group label, e.g. "Tools", "Frameworks"
  skills: string[];   // individual chip values within the group
}
 
export interface SignatureEntry {
  id: string;
  imageUrl?: string | null;
  fullName: string;
  showDate: boolean;
  dateText: string;
}

export interface CustomSectionFields {
  title: boolean;
  description: boolean;
  date: boolean;
  icon: boolean;
}

export interface CustomSectionEntry {
  id: string;
  title: string;
  subtitle?: string;
  datePeriod?: string;
  icon?: string;
  bullets: string[];
}

export interface CustomSection {
  id: string;
  label: string;
  fields: CustomSectionFields;
  entries: CustomSectionEntry[];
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
  customSections: CustomSection[];
  languages?: LanguageEntry[];
  strengths?: StrengthEntry[];
  industryExpertise?: IndustryExpertiseEntry[];
  interests?: InterestEntry[];
  volunteering?: VolunteeringEntry[];
  myTime?: MyTimeEntry[];
  socialNetworks?: SocialNetworkEntry[];
  awards?: AwardEntry[];
  references?: ReferenceEntry[];
  referencesSettings?: { showContact: boolean };
  myLifePhilosophy?: MyLifePhilosophyEntry[];
  publications?: PublicationEntry[];
  books?: BookEntry[];
  additionalExperience?: AdditionalExperienceEntry[];
  additionalSkills?: AdditionalSkillEntry[];
  signature?: SignatureEntry[];
}

export interface Section {
  id: SectionId;
  label: string;
  locked?: boolean;
}

export interface DesignSettings {
  pageMargins: number; // 1 to 5
  sectionSpacing: number; // 1 to 5
  themeColor: string; // hex color
  fontFamily: string;
  fontSize: number; // 1 to 3 (small, medium, large)
  lineHeight: number; // 1 to 3 (condensed, normal, spacious)
  backgroundPattern: string; // none, hexagons, waves, etc.
  showBranding: boolean;
  signatureUrl?: string | null;
}
