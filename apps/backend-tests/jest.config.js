const path = require('path');
const {
  setupFiles = [],
  moduleNameMapper = {},
  ...baseConfig
} = require('../../jest-base.config');

const config = {
  ...baseConfig,
  rootDir: __dirname,
  displayName: 'backend-tests',
  setupFiles: [...setupFiles, './jest.setup.js'],

  moduleNameMapper: {
    ...moduleNameMapper,
  },

  testTimeout: 15000,
  maxWorkers: 1,
  bail: true,
};

module.exports = config;
