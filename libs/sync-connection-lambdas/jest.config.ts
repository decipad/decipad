/* eslint-disable */
/* eslint-disable */
/* eslint-disable */
const { setupFiles = [], ...baseConfig } = require('../../jest-base.config');

export default {
  ...baseConfig,
  rootDir: __dirname,
  displayName: 'sync-connection-lambdas',
  setupFiles: [...setupFiles, './jest.setup.js'],
  testTimeout: 15000,
};
