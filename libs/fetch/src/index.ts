export function fetch(
  url: string | URL,
  init?: RequestInit
): ReturnType<typeof global.fetch> {
  const base =
    'window' in global && 'location' in window
      ? global.location.origin
      : process.env.DECI_APP_URL_BASE || 'http://localhost:3000';
  const { href } = url instanceof URL ? url : new URL(url, base);
  return global.fetch(href, init);
}
