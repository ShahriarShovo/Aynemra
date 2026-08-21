import { ResumeData, Section } from './types';
import { nanoid } from 'nanoid';

// ─── Default Resume Data ────────────────────────────────────────────────────
export const defaultResumeData: ResumeData = {
  header: {
    name: 'YOUR NAME',
    role: 'The role you are applying for?',
    email: 'Email',
    linkedin: 'LinkedIn/Portfolio',
    location: 'Location',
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
    { id: nanoid(), company: 'Company Name', title: 'Title', location: 'Location', datePeriod: 'Date period', bullets: ['Highlight your accomplishments, using numbers if possible.'] },
    { id: nanoid(), company: 'Company Name', title: 'Title', location: 'Location', datePeriod: 'Date period', bullets: ['Highlight your accomplishments, using numbers if possible.'] },
    { id: nanoid(), company: 'Company Name', title: 'Title', location: 'Location', datePeriod: 'Date period', bullets: ['Highlight your accomplishments, using numbers if possible.'] },
  ],
  education: [
    { id: nanoid(), school: 'School or University', degree: 'Degree and Field of Study', location: 'Location', datePeriod: 'Date period' },
    { id: nanoid(), school: 'School or University', degree: 'Degree and Field of Study', location: 'Location', datePeriod: 'Date period' },
  ],
  keyAchievements: [
    { id: nanoid(), title: 'Your Achievement', description: 'Describe what you did and the impact it had.' },
    { id: nanoid(), title: 'Your Achievement', description: 'Describe what you did and the impact it had.' },
    { id: nanoid(), title: 'Your Achievement', description: 'Describe what you did and the impact it had.' },
  ],
  skills: ['Your Skill'],
  certification: [
    { id: nanoid(), courseTitle: 'Course Title', institution: 'Which institution provided the course?' },
    { id: nanoid(), courseTitle: 'Course Title', institution: 'Which institution provided the course?' },
  ],
  projects: [
    { id: nanoid(), name: 'Project Name', location: 'Location', datePeriod: 'Date period', outcome: "What was a successful outcome of your work? (e.g. Raised $3,000 for the charity)" },
  ],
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
];
