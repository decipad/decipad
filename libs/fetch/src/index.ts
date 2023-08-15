export function fetch(
  _url: string | URL,
  init?: RequestInit
): ReturnType<typeof global.fetch> {
  let url: URL;
  if (typeof _url === 'string') {
    const base = 'http://localhost:3000';
    url = new URL(_url, base);
  } else {
    url = _url;
  }
  const { href } = url;
  return fetch(href, init);
}
