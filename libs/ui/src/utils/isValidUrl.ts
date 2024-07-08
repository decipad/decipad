export const isValidURL = (urlString: string): boolean => {
  try {
    // eslint-disable-next-line no-new
    const parsedUrl = new URL(urlString);
    const allowedProtocols = ['http:', 'https:', 'mailto:', 'tel:'];
    return allowedProtocols.includes(parsedUrl.protocol);
  } catch (e) {
    return false;
  }
};
