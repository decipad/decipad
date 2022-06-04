/* eslint-disable */
/* eslint-disable */
/* eslint-disable */
const { setupFiles = [], ...baseConfig } = require('../../jest-base.config');

export default {
  ...baseConfig,
  rootDir: __dirname,
  displayName: 'dynamodb-lock',
  setupFiles: [...setupFiles, './jest.setup.js'],
};
