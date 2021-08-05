const baseConfig = require('../../jest-base.config.js');

module.exports = {
  ...baseConfig,
  displayName: 'client-e2e',
  preset: 'jest-playwright-preset',
  testEnvironmentOptions: {
    'jest-playwright': {
      contextOptions: {
        baseURL: 'http://localhost:4200/',
      },
    },
  },
};
