import { T1ResumeData, T1DesignSettings } from './types';

export const defaultT1Data: T1ResumeData = {
  photoUrl: null,
  name: 'YOUR NAME',
  role: 'Associate III, Purchasing',
  contactFields: [
    { id: 'c1', icon: '✉', label: 'Email', value: 'your.email@example.com' },
    { id: 'c2', icon: '☎', label: 'Phone', value: '+1 (555) 123-4567' },
    { id: 'c3', icon: '⊙', label: 'Location', value: 'Manhattan, New York' },
    { id: 'c4', icon: 'in', label: 'LinkedIn', value: 'linkedin.com/in/yourname' },
    { id: 'c5', icon: '⊕', label: 'Website', value: 'www.yourwebsite.com' },
  ],
  skills: [
    { id: 's1', label: 'Purchasing', level: 4 },
    { id: 's2', label: 'Order Management', level: 3 },
    { id: 's3', label: 'Record Keeping', level: 4 },
    { id: 's4', label: 'Research and Analysis', level: 3 },
    { id: 's5', label: 'Team-Oriented', level: 5 },
    { id: 's6', label: 'Problem Resolution', level: 3 },
  ],
  languages: [
    { id: 'l1', label: 'English', level: 5 },
    { id: 'l2', label: 'Filipino', level: 3 },
  ],
  hobbies: [
    { id: 'h1', label: 'Reading Books' },
    { id: 'h2', label: 'Photography' },
    { id: 'h3', label: 'Travelling' },
  ],
  sidebarSections: ['skills', 'languages', 'hobbies'],
  summary: 'Enthusiastic Supply Chain Specialist eager to contribute to team success through hard work, attention to detail and excellent organizational skills. Motivated to learn, grow and excel in the logistics and supply chain industry.',
  experience: [
    { id: 'e1', company: 'Instace Micro', title: 'Associate III, Purchasing', datePeriod: 'Jul 2019 – Present', bullets: ['Responsible for purchasing of products and services to meet company requirements.', 'Negotiates best deals with vendors and ensures quality standards.'] },
    { id: 'e2', company: 'MN Corporate Solutions', title: 'Logistics Specialist', datePeriod: 'Apr 2018 – Jul 2019', bullets: ['Order fulfillment', 'Inventory Management of different consignment facilities.'] },
  ],
  education: [
    { id: 't1-ed-1', school: 'School or University', degree: 'Degree and Field of Study', datePeriod: 'Date period', bullets: ['Highlight your accomplishments.'] },
    { id: 't1-ed-2', school: 'School or University', degree: 'Degree and Field of Study', datePeriod: 'Date period', bullets: ['Highlight your accomplishments.'] },
  ],
  keyAchievements: [
    { id: 't1-ach-1', title: 'Your Achievement', description: 'Describe what you did and the impact it had.' },
    { id: 't1-ach-2', title: 'Your Achievement', description: 'Describe what you did and the impact it had.' },
  ],
  certification: [
    { id: 't1-cert-1', courseTitle: 'Course Title', institution: 'Which institution provided the course?' },
  ],
  mainSections: ['summary', 'experience', 'education', 'keyAchievements', 'certification'],
  customSections: [],
  sectionLabels: {
    contact: 'Contact', skills: 'Skills', languages: 'Languages', hobbies: 'Hobbies',
    summary: 'Summary', experience: 'Experience', education: 'Education',
    keyAchievements: 'Key Achievements', certification: 'Certifications',
  },
  headerSettings: {
    photo: true,
    name: true,
    role: true,
  },
};

export const defaultT1DesignSettings: T1DesignSettings = {
  sidebarColor: '#1E2A3A',
  accentColor: '#2DC08D',
  fontFamily: 'Inter',
  fontSize: 2,
  pageMargins: 3,
  sectionSpacing: 1,
  lineHeight: 2,
  backgroundPattern: 'none',
  signatureUrl: null,
  showBranding: true,
};
