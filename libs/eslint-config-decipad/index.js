const { overrides } = require('./base');

module.exports = {
  extends: [
    './base',
    'plugin:@typescript-eslint/eslint-recommended',
    'plugin:@typescript-eslint/recommended',
  ],
  plugins: [
    '@typescript-eslint/eslint-plugin',
    // 'tailwindcss', TODO: Add back in to lint tailwindcss. Leads to a lot of lint errors.
    'unused-imports',
  ],
  overrides,
};
