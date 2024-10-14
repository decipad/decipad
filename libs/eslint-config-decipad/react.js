const { overrides } = require('.');
const globals = require('globals');

module.exports = {
  extends: [
    './base',
    'eslint-config-react-app', // includes the TypeScript plugin
    'eslint-config-prettier',
  ],
  rules: {
    '@typescript-eslint/explicit-function-return-type': 'off',
    '@typescript-eslint/no-useless-constructor': 'off',

    'react/jsx-pascal-case': 'off',

    'no-console': ['error', { allow: ['error', 'warn', 'info'] }],

    'tailwindcss/no-unnecessary-arbitrary-value': 'off',
    'tailwindcss/enforces-shorthand': 'off',

    // false positives from testing-lib matchers
    'playwright/missing-playwright-await': 'off',
    'array-callback-return': 'off',
  },
  overrides: [
    ...overrides,
    {
      files: ['**/*.stories.tsx'],
      rules: { 'no-script-url': 'off' },
    },
  ],
  env: {
    browser: true,
  },
  globals: {
    React: true,
  },
};

