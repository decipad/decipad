/* eslint-disable */
/* eslint-disable */
/* eslint-disable */
const domConfig = require('../../jest-dom.config');

export default {
  ...domConfig,
  rootDir: __dirname,
  displayName: 'editor',

  coverageThreshold: {
    global: {
      functions: 70,
      statements: 72,
      branches: 60,
    },
  },
};
