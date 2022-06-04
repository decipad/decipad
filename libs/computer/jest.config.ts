/* eslint-disable */
/* eslint-disable */
/* eslint-disable */
const { ...baseConfig } = require('../../jest-base.config');

export default {
  ...baseConfig,
  rootDir: __dirname,
  displayName: 'docsync',

  coverageThreshold: {
    global: {
      functions: 88,
      statements: 89,
      branches: 83,
    },
  },
};
