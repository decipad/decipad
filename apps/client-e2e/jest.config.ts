/* eslint-disable */
/* eslint-disable */
/* eslint-disable */
const {
  setupFilesAfterEnv = [],
  ...baseConfig
} = require('../../jest-base.config');
const { baseUrl } = require('./testConfig');

const debug = process.env.DEBUG === 'true';

export default {
  ...baseConfig,
  rootDir: __dirname,
  displayName: 'client-e2e',
  preset: 'jest-playwright-preset',
  setupFilesAfterEnv: [...setupFilesAfterEnv, './src/utils/setup-tests.ts'],
  testEnvironmentOptions: {
    'jest-playwright': {
      contextOptions: {
        baseURL: baseUrl,
        acceptDownloads: true,
        strictSelectors: true,
      },
      actionTimeout: 2_000,
      navigationTimeout: 10_000,

      launchOptions: { headless: !debug },
      browsers: ['chromium'],
    },
  },

  testRegex: 'src/[^/]*\\.ts$',

  testTimeout: debug ? 0 : 60_000,
};
