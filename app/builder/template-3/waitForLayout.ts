/**
 * Waits until fonts, images, and layout inside `root` have fully settled.
 * Both the preview modal and the PDF export MUST call this before paginating;
 * otherwise the paginator measures a partially-rendered DOM and produces
 * different page breaks in preview vs PDF.
 */
export async function waitForLayout(root: HTMLElement | null): Promise<void> {
  if (!root) return;

  // 1. Web fonts
  try {
    if ('fonts' in document) {
      await document.fonts.ready;
    }
  } catch {
    // ignore on older browsers
  }

  // 2. Images
  const imgs = Array.from(root.querySelectorAll('img'));
  await Promise.all(
    imgs.map(
      (img) =>
        img.complete
          ? Promise.resolve()
          : new Promise<void>((res) => {
              img.addEventListener('load', () => res(), { once: true });
              img.addEventListener('error', () => res(), { once: true });
            })
    )
  );

  // 3. Two frames for layout to settle (and extra time for React useEffects)
  await new Promise<void>((r) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setTimeout(r, 100);
      });
    });
  });
}
