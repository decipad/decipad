/* eslint-disable */
/* eslint-disable */
/* eslint-disable */
const baseConfig = require('../../jest-base.config');

export default {
  ...baseConfig,
  rootDir: __dirname,
  displayName: 'utils',

  coverageThreshold: {
    global: {
      statements: 100,
      branches: 100,
      functions: 100,
    },
  },
};
