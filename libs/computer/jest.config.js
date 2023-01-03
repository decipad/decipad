const { setupFilesAfterEnv, ...baseConfig } = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  rootDir: __dirname,
  displayName: 'computer',
  setupFilesAfterEnv: [...setupFilesAfterEnv, './jest.setup.js'],

  coverageThreshold: {
    global: {
      statements: 88,
      branches: 78,
      functions: 86,
    },
  },
};
