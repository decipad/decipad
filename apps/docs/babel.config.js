module.exports = {
  presets: [require.resolve('@docusaurus/core/lib/babel/preset')],
  sourceType: 'unambiguous',
  plugins: [
    [
      require.resolve('@emotion/babel-plugin'),
      {
        sourceMap: true,
        // Always provides friendly classnames (according to `labelFormat`) for debugging purposes.
        autoLabel: 'always',
        labelFormat: '-[filename]--[local]',
        cssPropOptimization: true,
      },
    ],
  ],
};
