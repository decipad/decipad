const defaultBaseName = 'https://decipaddev.com';

module.exports = function baseName() {
  return (
    (typeof window !== 'undefined' &&
      `docs.${window?.location?.hostname || 'decipaddev.com'}`) ||
    defaultBaseName
  );
};
