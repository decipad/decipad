const {
  setupFilesAfterEnv = [],
  transform = {},
  ...baseConfig
} = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  displayName: 'docsync:browser',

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
    require.resolve('./jest.setup.js'),
  ],
};
