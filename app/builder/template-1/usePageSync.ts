import { RefObject, useEffect, useState } from 'react';
import { paginate, mirrorPageLayout, PageLayout } from './paginateLayout';

export function usePageSync(
  editorRef: RefObject<HTMLDivElement | null>,
  sourceRef: RefObject<HTMLDivElement | null>,
  data: unknown,
  design: unknown,
) {
  const [layout, setLayout] = useState<PageLayout | null>(null);

  useEffect(() => {
    let frame = 0;
    let cancelled = false;

    const run = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const wrapper = editorRef.current;
        const editor = wrapper?.querySelector<HTMLElement>('.t1-canvas-container');
        const source = sourceRef.current?.querySelector<HTMLElement>('.t1-canvas-container');
        if (cancelled || !wrapper || !editor || !source) return;

        const next = paginate(source);
        // মাপার সময় scroll যেন লাফ না দেয়
        wrapper.style.minHeight = `${wrapper.offsetHeight}px`;
        mirrorPageLayout(next, editor);
        wrapper.style.minHeight = '';
        setLayout(next);
      });
    };

    run();
    document.fonts.ready.then(run);

    // ছবি load হলে height বদলায়
    const nodes = [editorRef.current, sourceRef.current];
    nodes.forEach((n) => n?.addEventListener('load', run, true));

    // entry select করলে বা drag চলাকালে DOM বদলায়
    const mo = new MutationObserver(run);
    if (editorRef.current) mo.observe(editorRef.current, { childList: true, subtree: true });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      mo.disconnect();
      nodes.forEach((n) => n?.removeEventListener('load', run, true));
    };
  }, [editorRef, sourceRef, data, design]);

  return layout;
}