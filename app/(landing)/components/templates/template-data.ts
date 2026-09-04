export interface Template {
  id: number;
  src: string;
  name: string;
  format: 'ATS' | 'Creative' | 'Modern' | 'Other';
  isAvailable: boolean;
}

export const originalTemplates: Template[] = [
  { id: 1, src: "/landing_page/templates/template-1.png", name: "Executive Pro", format: "Creative", isAvailable: true },
  { id: 2, src: "/landing_page/templates/template-2.png", name: "Modern Tech", format: "Modern", isAvailable: false },
  { id: 3, src: "/landing_page/templates/template-3.png", name: "Classic Finance", format: "ATS", isAvailable: true },
  { id: 4, src: "/landing_page/templates/template-4.png", name: "Creative Design", format: "Creative", isAvailable: false },
  { id: 5, src: "/landing_page/templates/template-5.png", name: "Minimal Data", format: "ATS", isAvailable: false },
  { id: 6, src: "/landing_page/templates/template-6.png", name: "Director Elite", format: "ATS", isAvailable: false },
  { id: 7, src: "/landing_page/templates/template-7.png", name: "Classic Pro", format: "ATS", isAvailable: true },
];

export const MULTIPLIER = 100; // Massive array for seamless infinite looping
export const infiniteTemplates = Array.from({ length: MULTIPLIER }, (_, i) =>
  originalTemplates.map(t => ({ ...t, uniqueId: `${i}-${t.id}`, originalIndex: t.id - 1 }))
).flat();
