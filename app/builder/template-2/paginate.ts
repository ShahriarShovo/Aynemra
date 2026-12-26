import { paginate, PageConfig } from '../shared/paging';
import { PAGE_CUT_MARGIN } from './a4';

export const T2_PAGE: PageConfig = {
  canvas: '.t2-canvas-container',
  top: PAGE_CUT_MARGIN,
  bottom: PAGE_CUT_MARGIN,
};

export const paginateT2 = (canvas: HTMLElement) => paginate(canvas, T2_PAGE);

/** প্রতি page-এর নিচের branding — editor, preview আর PDF তিন জায়গায় একই */
export const T2_BRANDING =
  '<div style="position:absolute;left:0;right:0;bottom:0;display:flex;justify-content:space-between;' +
  'padding:8px 32px;border-top:1px solid #e5e7eb;background:#f9fafb;opacity:0.6;' +
  'font-family:system-ui,sans-serif;font-size:9px;line-height:14px;font-weight:500;color:#6b7280">' +
  '<span>www.aynemra.site</span><span style="letter-spacing:0.025em">POWERED BY AYNEMRA</span></div>';
