module.exports = {
  displayName: 'backend',
  testEnvironment: 'jsdom',
  preset: '../../jest.preset.js',
  setupFiles: ['./jest.setup.js'],
  coveragePathIgnorePatterns: ['node_modules', 'src'],
  maxWorkers: '50%',
  testTimeout: 10000,
  bail: true,
  coverageThreshold: {
    global: {
      branches: 48,
      functions: 73,
      lines: 80,
      statements: 81,
    },
  },
};
