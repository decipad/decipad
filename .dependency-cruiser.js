module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      comment: 'This dependency is part of a circular relationship',
      severity: 'error',
      from: {},
      to: {
        circular: true,
      },
    },
  ],
  options: {
    exclude: {
      path: 'node_modules',
    },
  },
};
