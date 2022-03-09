const {
  setupFiles = [],
  setupFilesAfterEnv = [],
  ...domConfig
} = require('../../jest-dom.config');

module.exports = {
  ...domConfig,
  rootDir: __dirname,
  displayName: 'editor',

  setupFiles: [...setupFiles, 'jest-canvas-mock'],
  setupFilesAfterEnv: [
    ...setupFilesAfterEnv,
    '../testutils/src/fake-resize-observer',
  ],

  coverageThreshold: {
    global: {
      statements: 33,
      branches: 33,
    },
  },
};
