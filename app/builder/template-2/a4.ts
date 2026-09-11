// A4 @ 96 DPI — the ONLY source of truth
export const A4_W = 794;
export const A4_H = 1123;
export const A4_MM_W = 210;
export const A4_MM_H = 297;

// Every discrete text size used across T2 components.
// Keep in sync when you add new ones.
export const T2_FONT_SIZES = [7, 8, 9, 10, 10.5, 11, 12, 13, 28] as const;

// Margin to apply when slicing continuous canvas into pages
export const PAGE_CUT_MARGIN = 80;