import baseUrl from './base-url';

<<<<<<< HEAD
type IOptions = Parameters<typeof fetch>[1] & {
  headers?: Record<string, string>;
  credentials?: string;
};

export default ({ apiPort }: { apiPort: number }) => {
  const origin = baseUrl(apiPort);
  return {
    call,
    withAuth(token: string) {
      return (url: string, _options?: IOptions) => {
        const { headers = {}, ...options } = _options || {};
        const cookies = headers.Cookie || '';
        const separator = cookies.length > 0 ? '; ' : '';
        headers.Cookie = `${cookies}${separator}next-auth.session-token=${token}`;
        options.credentials = 'same-origin';

        return call(url, { ...options, headers });
=======
export default ({ apiPort }: { apiPort: number }) => {
  return {
    call,
    withAuth(token: string) {
      return (url: string, options: Record<string, any> = {}) => {
        let headers = options.headers;
        if (!headers) {
          options.headers = headers = {};
        }
        let cookies = headers.Cookie || '';
        if (cookies.length > 0) {
          cookies += '; ';
        }
        headers.Cookie = `${cookies}next-auth.session-token=${token}`;
        options.credentials = 'same-origin';

        return call(url, options);
>>>>>>> WIP
      };
    },
  };

<<<<<<< HEAD
  async function call(_url: string, options: Record<string, any> = {}) {
    const { href } = new URL(_url, origin);
    const response = await fetch(href, options);
=======
  async function call(url: string, options: Record<string, any> = {}) {
    if (!url.startsWith('http')) {
      url = baseUrl(apiPort) + url;
    }
    const response = await fetch(url, options);
>>>>>>> WIP
    if (!response.ok) {
      throw new Error(
        'response was not ok: ' +
          response.status +
          ' : ' +
          (await response.text())
      );
    }

    return response;
  }
};
