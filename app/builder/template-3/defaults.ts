import { ResumeData, Section, DesignSettings } from './types';
import { nanoid } from 'nanoid';

// ─── Default Design Settings ────────────────────────────────────────────────
export const defaultDesignSettings: DesignSettings = {
  themeColor: '#2DC08D',
  fontFamily: 'Rubik',
  fontSize: 2,
  lineHeight: 2,
  pageMargins: 3,
  sectionSpacing: 3,
  backgroundPattern: 'none',
  showBranding: true,
  signatureUrl: null,
};

// ─── Default Resume Data ────────────────────────────────────────────────────
export const defaultResumeData: ResumeData = {
  header: {
    name: 'YOUR NAME',
    role: 'The role you are applying for?',
    email: 'your.email@example.com',
    phone: '+1 (555) 123-4567',
    linkedin: 'linkedin.com/in/yourname',
    extraLink: 'portfolio.com',
    location: 'City, Country',
    extraField: 'Open to relocation',
    dateOfBirth: '24 Jan 1995',
    nationality: 'American',
    photoUrl: null,
  },
  headerSettings: {
    title: true,
    phone: false,
    link: true,
    extraLink: false,
    email: true,
    location: true,
    uppercaseName: true,
    photo: false,
    extraField: false,
    dateOfBirth: false,
    nationality: false,
  },
  summary: '',
  experience: [
    { id: 'exp-1', company: 'Company Name', title: 'Title', location: 'Location', datePeriod: 'Date period', bullets: ['Highlight your accomplishments, using numbers if possible.'] },
    { id: 'exp-2', company: 'Company Name', title: 'Title', location: 'Location', datePeriod: 'Date period', bullets: ['Highlight your accomplishments, using numbers if possible.'] },
    { id: 'exp-3', company: 'Company Name', title: 'Title', location: 'Location', datePeriod: 'Date period', bullets: ['Highlight your accomplishments, using numbers if possible.'] },
  ],
  education: [
    { id: 'edu-1', school: 'School or University', degree: 'Degree and Field of Study', location: 'Location', datePeriod: 'Date period' },
    { id: 'edu-2', school: 'School or University', degree: 'Degree and Field of Study', location: 'Location', datePeriod: 'Date period' },
  ],
  keyAchievements: [
    { id: 'ach-1', title: 'Your Achievement', description: 'Describe what you did and the impact it had.' },
    { id: 'ach-2', title: 'Your Achievement', description: 'Describe what you did and the impact it had.' },
    { id: 'ach-3', title: 'Your Achievement', description: 'Describe what you did and the impact it had.' },
  ],
  skills: ['Your Skill'],
  skillGroups: [],
  certification: [
    { id: 'cert-1', courseTitle: 'Course Title', institution: 'Which institution provided the course?' },
    { id: 'cert-2', courseTitle: 'Course Title', institution: 'Which institution provided the course?' },
  ],
  projects: [
    { id: 'proj-1', name: 'Project Name', location: 'Location', datePeriod: 'Date period', outcome: "What was a successful outcome of your work? (e.g. Raised $3,000 for the charity)" },
  ],
  customSections: [],
  socialNetworks: [],
};

// ─── Default Section Order ──────────────────────────────────────────────────
export const defaultSections: Section[] = [
  { id: 'header', label: 'Header', locked: true },
  { id: 'summary', label: 'Summary' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'keyAchievements', label: 'Key Achievements' },
  { id: 'skills', label: 'Skills' },
  { id: 'certification', label: 'Certification' },
  { id: 'projects', label: 'Projects' },
  { id: 'findMeOnline', label: 'Find me online' },
];
