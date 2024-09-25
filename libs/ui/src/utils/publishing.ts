export const aliasUrl = (aliasName: string) => {
  return encodeURIComponent(
    aliasName
      .toLocaleLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')
  );
};
