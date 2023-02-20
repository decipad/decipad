export function fetch(
  url: string,
  init?: RequestInit
): ReturnType<typeof global.fetch> {
  const base =
    'window' in global && 'location' in window
      ? global.location.origin
      : process.env.DECI_APP_URL_BASE || 'http://localhost:3000';
  const { href } = new URL(url, base);
  return global.fetch(href, init);
}
