const breakpoints = {
  medium: 768,
} as const;

export function minWidth<V extends keyof typeof breakpoints>(bp: V): string {
  return `@media (min-width: ${breakpoints[bp]}px)`;
}
