export interface Template {
  id: number;
  src: string;
  name: string;
  format: 'ATS' | 'Creative' | 'Modern' | 'Other';
  isAvailable: boolean;
}

export const originalTemplates: Template[] = [
  { id: 1, src: "/landing_page/templates/template-1.png", name: "Executive Pro", format: "Creative", isAvailable: true },
  { id: 2, src: "/landing_page/templates/template-2.png", name: "Classic Finance", format: "ATS", isAvailable: true },
  { id: 3, src: "/landing_page/templates/template-3.png", name: "Classic Pro", format: "ATS", isAvailable: true },
];
