export interface Template {
  id: number;
  src: string;
  name: string;
  format: 'ATS' | 'Creative' | 'Modern' | 'Other';
  isAvailable: boolean;
  basePrice: number;
  baseOriginalPrice: number;
  discount: string;
}

export const originalTemplates: Template[] = [
  { id: 1, src: "/landing_page/templates/template-1.png", name: "Executive Pro", format: "Creative", isAvailable: true, basePrice: 2.99, baseOriginalPrice: 9.99, discount: "70% OFF" },
  { id: 2, src: "/landing_page/templates/template-2.png", name: "Classic Finance", format: "ATS", isAvailable: true, basePrice: 1.99, baseOriginalPrice: 7.99, discount: "75% OFF" },
  { id: 3, src: "/landing_page/templates/template-3.png", name: "Classic Pro", format: "ATS", isAvailable: true, basePrice: 3.99, baseOriginalPrice: 12.99, discount: "69% OFF" },
];
