const baseConfig = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  displayName: 'sync-protocol',

  collectCoverageFrom: ['src/**/*.ts'],
  coverageThreshold: {
    global: {
      statements: 100,
      branches: 100,
      functions: 100,
      lines: 100,
    },
  },
};
