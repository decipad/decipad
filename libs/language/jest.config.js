const {
  setupFilesAfterEnv = [],
  ...baseConfig
} = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  displayName: 'language',
  // testEnvironment: 'jsdom',

  setupFilesAfterEnv: [...setupFilesAfterEnv, './jest.setup.js'],

  transformIgnorePatterns: [
    'node_modules/(?!(@apache-arrow/es5-cjs)/)',
    '\\.pnp\\.[^\\/]+$',
  ],

  collectCoverageFrom: ['src/**/*.ts'],
  coveragePathIgnorePatterns: ['/node_modules/', 'src/testUtils'],
  coverageThreshold: {
    global: {
      statements: 95,
      branches: 89,
      functions: 96,
      lines: 95,
    },
  },
};
