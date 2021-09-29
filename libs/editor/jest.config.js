const {
  transform,
  setupFilesAfterEnv = [],
  ...baseConfig
} = require('../../jest-base.config');

module.exports = {
  projects: [
    {
      ...baseConfig,
      displayName: 'editor',

      transform: {
        ...transform,
        '^.+\\.(gif|jpg|png)$': require.resolve(
          '../testutils/src/filename-transform.js'
        ),
      },

      testEnvironment: 'jsdom',
      snapshotSerializers: ['@emotion/jest/serializer'],
      setupFilesAfterEnv: [
        ...setupFilesAfterEnv,
        require.resolve('./src/test-utils/setupTests.ts'),
      ],
    },
    require.resolve('./jest-browser.config.js'),
  ],
};
