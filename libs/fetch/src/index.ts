export function fetch(url: string): ReturnType<typeof global.fetch> {
  const urlBase = process.env.NEXTAUTH_URL || 'http://localhost:4200';
  return global.fetch(new URL(url, urlBase).href);
}
