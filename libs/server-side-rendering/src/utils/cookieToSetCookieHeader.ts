export const cookieToSetCookieHeader = (
  cookieString: string
): [string, string] => ['Set-Cookie', cookieString];
