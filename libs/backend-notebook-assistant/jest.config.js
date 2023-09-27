const {
  setupFilesAfterEnv = [],
  ...baseConfig
} = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  rootDir: __dirname,
  displayName: 'backend-notebook-assistant',
  setupFilesAfterEnv: [...setupFilesAfterEnv, './jest.setup.js'],
  testTimeout: 200_000,
};
