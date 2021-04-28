module.exports = {
  preset: 'ts-jest',
  rootDir: '.',
  roots: ['<rootDir>'],
  testRegex: '.spec.[jt]s$',
  transform: {
    '^.+\\.[jt]s$': 'ts-jest',
  },
  testEnvironment: 'jsdom',
  projects: ['<rootDir>'],
  coverageDirectory: './coverage',
  moduleFileExtensions: ['js', 'ts', 'tsx', 'json'],
  testPathIgnorePatterns: [
    '<rootDir>[/\\\\](node_modules|.next|cypress|dist)[/\\\\]',
  ],
  transformIgnorePatterns: ['[/\\\\]node_modules[/\\\\].+\\.(js,ts|tsx)$'],
  collectCoverageFrom: ['src/**/*.ts'],
  coverageThreshold: {
    global: {
      branches: 77,
      functions: 94,
      lines: 93,
      statements: 93,
    },
  },
  globals: {
    'ts-jest': {
      diagnostics: false,
      isolatedModules: true,
    },
  },
  setupFiles: ['./jest.setup.js'],
};
