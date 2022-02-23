const domConfig = require('../../jest-dom.config');

module.exports = {
  ...domConfig,
  rootDir: __dirname,
  displayName: 'editor',

  moduleNameMapper: {
    // TODO: not sure why this should be needed by jest, but it's needed...
    '@decipad/editor-types': `${__dirname}/../editor-types/src`,
  },

  coverageThreshold: {
    global: {
      statements: 33,
      branches: 33,
    },
  },
};
