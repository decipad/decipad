const {
  coveragePathIgnorePatterns,
  setupFiles = [],
  setupFilesAfterEnv = [],
  ...domConfig
} = require('../../jest-dom.config');

module.exports = {
  projects: [
    {
      ...domConfig,
      rootDir: __dirname,
      displayName: 'ui',

      coveragePathIgnorePatterns: [
        ...coveragePathIgnorePatterns,
        '<rootDir>/src/lib',
      ],
      setupFiles: [...setupFiles, 'jest-canvas-mock'],
      setupFilesAfterEnv: [
        ...setupFilesAfterEnv,
        '../testutils/src/fake-resize-observer',
      ],
    },
    require.resolve('./jest-browser.config.js'),
  ],

  coverageThreshold: {
    global: {
      statements: 85,
      branches: 85,
    },
  },
};
