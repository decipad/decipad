module.exports = {
  presets: [
    require.resolve('@babel/preset-typescript'),
    require.resolve('@babel/preset-env'),
  ],
  plugins: [
    require.resolve('@babel/plugin-transform-runtime'),
    // set to non loose
    [
      require.resolve('@babel/plugin-proposal-class-properties'),
      { loose: false },
    ],
    [
      require.resolve('@babel/plugin-proposal-private-methods'),
      { loose: false },
    ],
    [
      require.resolve('@babel/plugin-proposal-private-property-in-object'),
      { loose: false },
    ],
    // required until using actual workspace packages instead of path definitions
    require.resolve('babel-plugin-tsconfig-paths'),
  ],
  babelrcRoots: ['libs/*', 'apps/*'],
};
