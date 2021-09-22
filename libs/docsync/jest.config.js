const { setupFiles = [], ...baseConfig } = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  displayName: 'docsync',

  testEnvironment: 'jsdom',
  setupFiles: [...setupFiles, './jest.setup.js', 'fake-indexeddb/auto'],

  bail: true,

  collectCoverageFrom: ['src/**/*.(ts|tsx)'],
  coverageThreshold: {
    global: {
      statements: 96,
      branches: 73,
      functions: 98,
      lines: 97,
    },
  },
};
