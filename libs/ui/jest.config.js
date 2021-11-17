const domConfig = require('../../jest-dom.config');

module.exports = {
  projects: [
    {
      ...domConfig,
      displayName: 'ui',
      setupFilesAfterEnv: [
        ...domConfig.setupFilesAfterEnv,
        require.resolve('./src/test-utils/jest/setupChakra.ts'),
      ],
    },
    require.resolve('./jest-browser.config.js'),
  ],
};
