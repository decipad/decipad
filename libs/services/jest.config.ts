/* eslint-disable */
/* eslint-disable */
/* eslint-disable */
const baseConfig = require('../../jest-base.config');

export default {
  ...baseConfig,
  rootDir: __dirname,
  displayName: 'services',
  testEnvironment: 'jsdom',
};
