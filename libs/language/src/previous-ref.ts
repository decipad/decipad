const previousRefs = new Set(['_', 'previous']);

export function isPreviousRef(ref: string): boolean {
  return previousRefs.has(ref);
}
