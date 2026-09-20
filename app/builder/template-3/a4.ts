// A4 @ 96 DPI — the ONLY source of truth
export const A4_W = 794;
export const A4_H = 1123;
export const A4_MM_W = 210;
export const A4_MM_H = 297;
// Branding footer geometry (used by preview overlay, PDF, and pagination reserve)
export const BRANDING_HEIGHT = 32;   // px — total strip height at the bottom of every page
export const PAGE_BOTTOM_GAP  = 16;  // px — visual gap between last entry and branding strip

// Derived — do not hardcode
export const PAGE_TOP_PAD = 48;
export const PAGE_BOTTOM_PAD = BRANDING_HEIGHT + PAGE_BOTTOM_GAP; // = 48

// Every discrete text size used across T2 components.
// Keep in sync when you add new ones.
export const T2_FONT_SIZES = [7, 8, 9, 10, 10.5, 11, 12, 13, 28] as const;
