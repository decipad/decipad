export const isValidURL = (urlString: string): boolean => {
  try {
    // eslint-disable-next-line no-new
    const parsedUrl = new URL(urlString);
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
  } catch (e) {
    return false;
  }
};
