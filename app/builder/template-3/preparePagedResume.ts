import { A4_H } from './a4';
import { computePageBreaks } from './paginate';

export function preparePagedResume(source: HTMLElement): {
  pageCount: number;
  preparedHtml: string;
} {
  // Apply pagination pushes (mutates DOM in place by writing marginTop)
  computePageBreaks(source);

  // Force a synchronous reflow so scrollHeight reflects the mutations.
  // Without this, some browsers return the pre-mutation height.
  void source.offsetHeight;

  const pageCount = Math.max(1, Math.ceil(source.scrollHeight / A4_H));
  const preparedHtml = source.outerHTML;

  console.log('[preparePagedResume]', {
    scrollHeight: source.scrollHeight,
    pageCount: Math.max(1, Math.ceil(source.scrollHeight / A4_H)),
    caller: new Error().stack?.split('\n')[2]?.trim(),
  });

  return { pageCount, preparedHtml };
}
