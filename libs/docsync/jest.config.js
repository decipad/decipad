const path = require('path');

const {
  setupFilesAfterEnv = [],
  transform = {},
  moduleNameMapper = {},
  ...baseConfig
} = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  displayName: 'docsync',
  testTimeout: 15000,
  maxWorkers: 1,
  bail: true,

  transform: {
    ...transform,
    '^.+\\.(gif|jpg|png)$': require.resolve(
      '../testutils/src/filename-transform.js'
    ),
  },

  testEnvironment: 'jsdom',
  setupFilesAfterEnv: [
    ...setupFilesAfterEnv,
    'fake-indexeddb/auto',
    './jest.setup.js',
  ],
  moduleNameMapper: {
    ...moduleNameMapper,
    '@decipad/slate-yjs': path.join(__dirname, '../slate-yjs/src'),
    '@decipad/y-websocket': path.join(__dirname, '../y-websocket/src'),
    '@decipad/y-indexeddb': path.join(__dirname, '../y-indexeddb/src'),
    '@decipad/utils': path.join(__dirname, '../utils/src'),
    '@decipad/fnqueue': path.join(__dirname, '../fnqueue/src'),
    '@decipad/fetch': path.join(__dirname, '../fetch/src'),
  },
};
