export const fetchReplacement = (window: Window) => {
  const { fetch: originalFetch } = window;
  return (...args: Parameters<typeof fetch>) => {
    console.log('fetch', args);
    return originalFetch.apply(window, args);
  };
};
