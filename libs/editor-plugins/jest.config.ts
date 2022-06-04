/* eslint-disable */
/* eslint-disable */
/* eslint-disable */
const domConfig = require('../../jest-dom.config');

export default {
  ...domConfig,
  rootDir: __dirname,
  displayName: 'editor-plugins',

  coverageThreshold: {
    global: {
      statements: 66,
      branches: 64,
    },
  },
};
