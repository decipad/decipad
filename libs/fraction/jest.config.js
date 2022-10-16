const baseConfig = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  rootDir: __dirname,
  displayName: 'fraction',
  coverageThreshold: {
    global: {
      statements: 73,
      branches: 57,
      functions: 75,
      lines: 71,
    },
  },
};
