// While we have Nx and can't know that a package.json script has already set TZ because there are so many ways of running Jest,
// we need to also ensure a defined TZ for the tests here just in case of e.g. `yarn nx test ui`.
process.env.TZ = process.env.TZ || 'America/Los_Angeles';

const { join } = require('path');
const { presets, plugins, moduleNameMapper } = require('./babel-web.config');

module.exports = {
  collectCoverageFrom: [
    '<rootDir>/src/**',
    '!<rootDir>/src/**/*.stories.tsx',
    '!<rootDir>/src/**/storybook-utils/**',
  ],
  coveragePathIgnorePatterns: ['^((?!<rootDir>).)*$'],

  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'mjs'],
  resolver: require.resolve('@nx/jest/plugins/resolver'),

  transform: {
    '^.+\\.[jt]sx?$': ['babel-jest', { presets, plugins }],
    '^.+\\.mjs$': ['babel-jest', { presets, plugins }],
  },
  transformIgnorePatterns: [
    'node_modules/(?!(lib0|y-protocols|@udecode/plate-.*|nanoid|@decipad/safejs|@formkit/auto-animate|.*dnd.*|next-auth|is-stream|get-stream|langchain|jsonpath-plus|react-tweet|p-time|mimic-function)/)',
    '\\.pnp\\.[^\\/]+$',
  ],

  moduleNameMapper: {
    ...moduleNameMapper,
    // '@decipad/editor-types': join(__dirname, 'libs/editor-types/src/index.ts'),
    // '@decipad/remote-computer': join(
    //   __dirname,
    //   'libs/remote-computer/src/index.ts'
    // ),
    // '@decipad/computer': join(__dirname, 'libs/computer/src/index.ts'),
    // '@decipad/language': join(__dirname, 'libs/language/src/index.ts'),
    // '@decipad/language-types': join(
    //   __dirname,
    //   'libs/language-types/src/index.ts'
    // ),
    // '@decipad/language-utils': join(
    //   __dirname,
    //   'libs/language-utils/src/index.ts'
    // ),
  },

  setupFilesAfterEnv: [
    require.resolve('./libs/testutils/src/serialize-big-int.js'),
    require.resolve('./libs/testutils/src/feature-flags-setup-after-env.js'),
    require.resolve('./libs/testutils/src/suppress-console-warnings.js'),
  ],
  testTimeout: 20000,
};
