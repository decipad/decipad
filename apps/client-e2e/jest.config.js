const {
  setupFilesAfterEnv = [],
  ...baseConfig
} = require('../../jest-base.config.js');

module.exports = {
  ...baseConfig,
  displayName: 'client-e2e',
  preset: 'jest-playwright-preset',
  setupFilesAfterEnv: [...setupFilesAfterEnv, './src/setupTests.ts'],
  testEnvironmentOptions: {
    'jest-playwright': {
      contextOptions: {
        baseURL: process.env.TEST_BASE_URL || 'http://localhost:4200/',
      },
    },
  },
};
