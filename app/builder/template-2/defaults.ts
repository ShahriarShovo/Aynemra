import { T2ResumeData, T2DesignSettings } from './types';

export const defaultT2Data: T2ResumeData = {
  photoUrl: null,
  name: 'YOUR NAME',
  role: 'Business Development Professional',
  phone: '+88 01817118571',
  email: 'contact@yoursite.net',
  linkedin: 'yourlinkedin',
  location: 'Dhaka, Bangladesh',
  summary: 'A professional CV writing and resume development service. We offer a range of services to help job seekers secure their dream jobs. Our expert team helps create winning CVs that increase the chances of getting hired.',
  urls: [],
  experience: [
    {
      id: 'e1',
      title: 'Your Designation',
      company: 'Company Name',
      companyIcon: 'C',
      datePeriod: 'Jan 2018 – Present',
      location: 'Dhaka, Bangladesh',
      bulletSections: [
        {
          label: 'Achievements:',
          bullets: [
            'Lorem ipsum dolor sit 6M amet, consectetur adipiscing elit, sed do eiusmodsed do eiusmo tempor 100k incididunt ut.',
            'labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrudquis nostrud 90% exercitation YOURCV.NET.',
          ],
        },
        {
          label: 'Responsibilities:',
          bullets: [
            'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla officia deseruntpariatur.',
            'Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officiestest a deserunt mollit animani id estest est.',
          ],
        },
      ],
    },
    {
      id: 'e2',
      title: 'Your Designation',
      company: 'Another Company',
      companyIcon: 'A',
      datePeriod: 'Oct 2015 – Dec 2017',
      location: 'Dhaka, Bangladesh',
      bulletSections: [
        {
          label: 'Achievements:',
          bullets: [
            'Lorem ipsum dolor sit amet, consectetur adipiscing 10M elit, sed do eiusmod tempor nostrudquis nostruincididunt ut.',
            'labore et dolore magna aliqua. Ut enim 500k ad minim veniam, quis nostrud esse cillum dolore exercitation ullamco.',
          ],
        },
        {
          label: 'Responsibilities:',
          bullets: [
            'Lorem ipsum dolor sit amet, consectetur adeiusmod tempor ipiscing elit, sed do eiusmod temporipísci incididunt uta.',
            'labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco.',
          ],
        },
      ],
    },
  ],
  education: [
    { id: 'ed1', degree: 'MBA in Lorem-', school: 'North South University', year: '2018', gpa: 'CGPA: 3.50/4' },
    { id: 'ed2', degree: 'BBA in Lorem-', school: 'University of Dhaka', year: '2015', gpa: 'CGPA: 3.46/4' },
  ],
  coreSkillColumns: [
    { id: 'cs1', skills: ['Requirements Analysis', 'Data-Driven Decision Making', 'Performance Monitoring & Evaluation', 'Risk Identification & Mitigation'] },
    { id: 'cs2', skills: ['Client & Internal Communication', 'Operational Support', 'Compliance Awareness', 'Resource Coordination'] },
    { id: 'cs3', skills: ['Continuous Learning', 'Attention to Detail', 'Documentation & Reporting', 'Ethical Conduct'] },
  ],
  technicalSkills: 'Xero • Microsoft Excel • Power BI • SQL • Python (Basic) • ERP Accounting Systems',
  leadership: [
    { id: 'l1', role: 'Vice President', description: 'Production and Operations Club – Managed inter-university event execution.' },
    { id: 'l2', role: 'Finalist', description: 'Marketiniac 1.0 Business Competition – Developed and presented a market strategy for a logistics tech startup.' },
  ],
  customSections: [],
  sectionOrder: ['experience', 'education', 'coreSkills', 'technicalSkills', 'leadership'],
  sectionLabels: {
    experience: 'WORK EXPERIENCE',
    education: 'EDUCATIONAL QUALIFICATIONS',
    coreSkills: 'CORE SKILLS',
    technicalSkills: 'TECHNICAL SKILLS',
    leadership: 'LEADERSHIP & EXTRACURRICULAR ACTIVITIES',
  },
  headerSettings: {
    photo: true,
    phone: true,
    email: true,
    linkedin: true,
    location: true,
    role: true,
    urls: false,
  },
};

export const defaultT2DesignSettings: T2DesignSettings = {
  accentColor: '#000000',
  fontFamily: 'Inter',
  fontSize: 2,
  pageMargins: 3,
  sectionSpacing: 3,
  lineHeight: 2,
  backgroundPattern: 'none',
  signatureUrl: null,
  showBranding: true,
};
