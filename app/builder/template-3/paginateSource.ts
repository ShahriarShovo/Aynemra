let cached: HTMLElement | null = null;

export function setPaginationSource(el: HTMLElement | null) {
  cached = el;
}

export function getPaginationSource(): HTMLElement | null {
  if (cached && !cached.isConnected) cached = null;
  return cached;
}
