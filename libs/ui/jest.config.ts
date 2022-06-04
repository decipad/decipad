/* eslint-disable */
/* eslint-disable */
/* eslint-disable */
const {
  coveragePathIgnorePatterns,
  ...domConfig
} = require('../../jest-dom.config');

export default {
  projects: [
    {
      ...domConfig,
      rootDir: __dirname,
      displayName: 'ui',

      coveragePathIgnorePatterns: [
        ...coveragePathIgnorePatterns,
        '<rootDir>/src/lib',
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
