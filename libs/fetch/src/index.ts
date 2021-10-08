export function fetch(url: string): ReturnType<typeof global.fetch> {
  const urlBase = process.env.NEXTAUTH_URL || 'http://localhost:4200';
  const { href } = new URL(url, urlBase);
  console.log('HREF:', href);
  return global.fetch(href);
}
