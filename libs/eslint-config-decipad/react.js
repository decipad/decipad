const { overrides } = require('.');

module.exports = {
  extends: [
    './base',
    'eslint-config-react-app', // includes the TypeScript plugin
    'eslint-config-prettier',
    'plugin:testing-library/react',
  ],
  rules: {
    '@typescript-eslint/explicit-function-return-type': 'off',

    'no-console': ['error', { allow: ['error', 'warn', 'info'] }],

    // testing-library's waitFor is sometimes used in beforeEach and requires an expect inside
    'jest/no-standalone-expect': 'off',

    // false positives from testing-lib matchers
    'playwright/missing-playwright-await': 'off',
    'array-callback-return': 'off',

    'testing-library/no-node-access': 'off',
  },
  overrides: [
    ...overrides,
    {
      files: ['**/*.stories.tsx'],
      rules: { 'no-script-url': 'off' },
    },
  ],
};
