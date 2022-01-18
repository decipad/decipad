const { setupFiles = [], ...baseConfig } = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  rootDir: __dirname,
  displayName: 'discord-customerservice-lambda',
  setupFiles: [...setupFiles, './jest.setup.js'],
};
