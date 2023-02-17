interface FetchReplacementOptions {
  authHeaders: HeadersInit;
}

export const fetchReplacement = (
  originalFetch: typeof fetch,
  { authHeaders }: FetchReplacementOptions
): typeof fetch => {
  return async (input, _init = {}) => {
    console.log('fetch', input);
    const init: RequestInit = {
      ..._init,
      headers: {
        ..._init.headers,
        ...authHeaders,
      },
    };
    const results = await originalFetch.call(window, input, init);
    console.log('fetch result', results);
    return results;
  };
};
