const { join } = require('node:path');
const {
  setupFilesAfterEnv = [],
  transform,
  ...baseConfig
} = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  // rootDir: join(__dirname),
  displayName: 'backend-code-assistant',
  setupFilesAfterEnv: [...setupFilesAfterEnv, join(__dirname, 'jest.setup.js')],
  transform: {
    ...transform,
    '^.+\\.[jt]sx?$': ['@swc/jest'],
    '^.+\\.mjs$': ['@swc/jest'],
  },
};
