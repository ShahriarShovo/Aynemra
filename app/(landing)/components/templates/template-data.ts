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
  { id: 1, src: "/landing_page/templates/template-1.png", name: "Executive Pro", format: "Creative", isAvailable: true, basePrice: 100.00, baseOriginalPrice: 250.00, discount: "60% OFF" },
  { id: 2, src: "/landing_page/templates/template-2.png", name: "Classic Finance", format: "ATS", isAvailable: true, basePrice: 50.00, baseOriginalPrice: 150.00, discount: "67% OFF" },
  { id: 3, src: "/landing_page/templates/template-3.png", name: "Classic Pro", format: "ATS", isAvailable: true, basePrice: 200.00, baseOriginalPrice: 400.00, discount: "50% OFF" },
];
