const { join } = require('node:path');
const {
  setupFilesAfterEnv = [],
  // transform,
  // moduleNameMapper,
  ...baseConfig
} = require('../../jest-base.config');

module.exports = {
  ...baseConfig,
  // rootDir: join(__dirname),
  displayName: 'backend-code-assistant',
  setupFilesAfterEnv: [...setupFilesAfterEnv, join(__dirname, 'jest.setup.js')],
  // transform: {
  //   ...transform,
  // '^.+\\.[jt]sx?$': ['@swc/jest'],
  // '^.+\\.mjs$': ['@swc/jest'],
  // },
  // moduleNameMapper: {
  //   ...moduleNameMapper,
  //   '@decipad/remote-computer': join(
  //     __dirname,
  //     '..',
  //     'libs/remote-computer/src/index.ts'
  //   ),
  //   '@decipad/computer': join(__dirname, '..', 'computer/src/index.ts'),
  //   '@decipad/language': join(__dirname, '..', 'language/src/index.ts'),
  //   '@decipad/language-types': join(
  //     __dirname,
  //     '..',
  //     'language-types/src/index.ts'
  //   ),
  //   '@decipad/language-utils': join(
  //     __dirname,
  //     '..',
  //     'language-utils/src/index.ts'
  //   ),
  // },
};
