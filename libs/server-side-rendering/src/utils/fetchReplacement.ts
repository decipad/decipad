export const fetchReplacement = (originalFetch: typeof fetch): typeof fetch => {
  return async (...args: Parameters<typeof fetch>) => {
    console.log('fetch', args[0]);
    console.log('headers', args[1]?.headers);
    const results = await originalFetch.apply(window, args);
    console.log('results:', results);
    return results;
  };
};
