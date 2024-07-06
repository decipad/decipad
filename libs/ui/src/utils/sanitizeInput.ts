import DOMPurify from 'dompurify';

function sanitizeUrl(url: string) {
  return url.replace(/[^-A-Za-z0-9+&@#/%?=~_|!:,.;()]/g, '');
}

export const sanitizeInput = ({
  input,
  isURL = false,
}: {
  input: string;
  isURL: boolean;
}) => {
  if (isURL) {
    // doesnt check for validity of URLS
    // use `isValidURL` in your function for that
    // this is just to prevent XSS attacks
    return sanitizeUrl(input);
  }
  return DOMPurify.sanitize(input);
};
