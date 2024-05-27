const { setupFiles = [], ...baseConfig } = require('../../jest-dom.swc.config');

module.exports = {
  ...baseConfig,
  rootDir: __dirname,
  displayName: 'remote-computer',
  setupFiles: ['jsdom-worker', ...setupFiles],
};
