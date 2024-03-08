export const isValidURL = (str: string | null): boolean => {
  if (!str) return false;

  const pattern = new RegExp(
    '^(https?:\\/\\/)' +
      '([\\da-z\\.-]+)\\.' +
      '([a-z\\.]{2,6})' +
      '(\\/[-a-zA-Z\\d%_.~+&:;=,@\\[\\]]*)*' +
      '(\\?[;&a-z\\d%_.~+=-]*)?' +
      '(\\#[-a-z\\d_]*)?$',
    'i'
  );

  return pattern.test(str);
};
