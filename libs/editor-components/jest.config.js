const domConfig = require('../../jest-dom.swc.config');

module.exports = {
  ...domConfig,
  rootDir: __dirname,
  displayName: 'editor-components',
  setupFilesAfterEnv: [...domConfig.setupFilesAfterEnv, './jest.setup.js'],
};
