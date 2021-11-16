const {
  testEnvironment,
  setupFilesAfterEnv = [],
  ...domConfig
} = require('../../jest-dom.config');

module.exports = {
  ...domConfig,
  displayName: 'browser:ui',

  testMatch: ['**/*.browser-{test,spec}.{js,jsx,ts,tsx}'],

  preset: 'jest-playwright-jsdom',
  setupFilesAfterEnv: [
    ...setupFilesAfterEnv,
    require.resolve('./src/test-utils/jest/setupPlaywright.ts'),
  ],
  testEnvironmentOptions: {
    'jest-playwright': {
      // defaults, here for ease of tweaking
      launchOptions: {
        headless: true,
      },
      browsers: ['chromium'],
    },
  },
};
