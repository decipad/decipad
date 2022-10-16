const baseConfig = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  rootDir: __dirname,
  displayName: 'fraction',
  coverageThreshold: {
    global: {
      statements: 69,
      branches: 38,
      functions: 68,
      lines: 67,
    },
  },
};
