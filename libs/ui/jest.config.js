const {
  setupFilesAfterEnv = [],
  setupFiles = [],
  transform,
  ...baseConfig
} = require('../../jest-base.config');

module.exports = {
  projects: [
    {
      ...baseConfig,
      displayName: 'ui',

      transform: {
        ...transform,
        '^.+\\.(gif|jpg|png)$': require.resolve(
          './src/test-utils/jest/filenameTransform.js'
        ),
      },

      testEnvironment: 'jsdom',
      setupFilesAfterEnv: [
        ...setupFilesAfterEnv,
        require.resolve('./src/test-utils/jest/setupTests.ts'),
      ],
    },
    require.resolve('./jest-browser.config.js'),
  ],
};
