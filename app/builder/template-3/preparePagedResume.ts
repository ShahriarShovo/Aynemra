import { paginateT3 } from './paginate';

export function preparePagedResume(source: HTMLElement): {
  pageCount: number;
  preparedHtml: string;
} {
  // Apply pagination pushes (mutates DOM in place by writing marginTop)
  const { pageCount } = paginateT3(source);
  const preparedHtml = source.outerHTML;

  return { pageCount, preparedHtml };
}
