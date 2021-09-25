const {
  setupFilesAfterEnv = [],
  ...baseConfig
} = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  displayName: 'docsync:browser',

  testMatch: ['**/*.browser-{test,spec}.{js,jsx,ts,tsx}'],

  preset: 'jest-playwright-jsdom',
  setupFilesAfterEnv: [
    ...setupFilesAfterEnv,
    require.resolve('./jest.setup.js'),
  ],
  // defaults, here for ease of tweaking
  testEnvironmentOptions: {
    'jest-playwright': {
      launchOptions: { headless: true },
      browsers: ['chromium'],
    },
  },
};
