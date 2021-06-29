module.exports = {
  displayName: 'backend',
  testEnvironment: 'jsdom',
  preset: '../../jest.preset.js',
  setupFiles: ['./jest.setup.js'],
  coveragePathIgnorePatterns: ['node_modules', 'src'],
  maxWorkers: Number(process.env.JEST_MAX_WORKERS) || undefined,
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
