module.exports = {
  displayName: 'runtime',
  preset: '../../jest.preset.js',
  setupFiles: ['./jest.setup.js'],
  collectCoverageFrom: ['src/**/*.ts'],
  maxWorkers: 1,
  coverageThreshold: {
    global: {
      branches: 58,
      functions: 71,
      lines: 75,
      statements: 75,
    },
  },
};
