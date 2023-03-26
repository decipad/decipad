const jsonPathsFromUnknown = (u: unknown): string[] => {
  if (u == null) {
    return [];
  }
  if (typeof u !== 'object') {
    return ['']; // self
  }
  if (Array.isArray(u)) {
    return ['', ...u.map((_, index) => `[${index}]`)];
  }
  return jsonPathsFromObject(u as Record<string, unknown>, false);
};

export const jsonPathsFromObject = (
  object: Record<string, unknown>,
  root = true
): string[] => {
  const paths = Object.keys(object)
    .map((key) => {
      const valuePaths = jsonPathsFromUnknown(object[key]);
      return valuePaths.map((valuePath) => `.${key}${valuePath}`);
    })
    .flat(1);
  if (root) {
    return paths.map((p) => p.substring(1));
  }
  return paths;
};
