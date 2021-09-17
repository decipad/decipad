const baseConfig = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  displayName: 'sync-protocol',

  collectCoverageFrom: ['src/**/*.ts'],
  testEnvironment: 'jsdom',
};
