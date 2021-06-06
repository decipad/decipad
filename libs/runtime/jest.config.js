module.exports = {
  displayName: 'runtime',
  preset: '../../jest.preset.js',
  setupFiles: ['./jest.setup.js'],
  collectCoverageFrom: ['src/**/*.ts'],
  maxWorkers: 1,
  coverageThreshold: {
    global: {
      branches: 71,
      functions: 83,
      lines: 86,
      statements: 86,
    },
  },
};
