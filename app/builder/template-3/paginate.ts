import { A4_H, PAGE_TOP_PAD, PAGE_BOTTOM_PAD, BRANDING_HEIGHT } from './a4';
import { paginate, PageConfig } from '../shared/paging';

// How much slack the paginator adds on top of PAGE_BOTTOM_PAD to absorb
// html-to-image's metric expansion. Exported so the rasterizer can mask
// the same zone the paginator reserves.
export const HTML_TO_IMAGE_EXPANSION_BUFFER = 24;

export const T3_PAGE: PageConfig = {
  canvas: '.canvas-container',
  top: PAGE_TOP_PAD,
  bottom: PAGE_BOTTOM_PAD + HTML_TO_IMAGE_EXPANSION_BUFFER,
};

/** Editor, Preview আর PDF — সবার page break এই এক function থেকে */
export const paginateT3 = (container: HTMLElement) => paginate(container, T3_PAGE);

export function computePageBreaks(container: HTMLElement): number[] {
  return Array.from({ length: paginateT3(container).pageCount }, (_, i) => i * A4_H);
}

/** Editor canvas-এর প্রতি page-এর নিচের branding (Preview modal-এর মতোই) */
export const T3_BRANDING =
  `<div style="position:absolute;left:0;right:0;bottom:0;height:${BRANDING_HEIGHT}px;box-sizing:border-box;` +
  'display:flex;align-items:center;justify-content:space-between;padding:0 40px;background:#fff;' +
  'border-top:1px solid #F3F4F6;font-size:9px;font-weight:500;color:#9ca3af">' +
  '<span>www.aynemra.site</span><span style="letter-spacing:0.025em">POWERED BY AYNEMRA</span></div>';
