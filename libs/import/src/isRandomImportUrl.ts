const supportedPathTerminations = ['.csv', '.arrow', '.json'];
const supportedContentTypes = [
  'text/csv',
  'application/json',
  'application/vnd.apache.arrow',
];

export const isRandomImportUrl = async (url: URL): Promise<boolean> => {
  const is = supportedPathTerminations.some((path) =>
    url.pathname.endsWith(path)
  );
  if (is) {
    return is;
  }

  try {
    const { headers } = await fetch(url);
    const type = headers.get('Content-Type');
    return (
      (type &&
        supportedContentTypes.some((contentType) =>
          type.startsWith(contentType)
        )) ||
      false
    );
  } catch (err) {
    return false;
  }
};
