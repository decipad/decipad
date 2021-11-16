module.exports = {
  presets: [
    require.resolve('@docusaurus/core/lib/babel/preset'),
    require.resolve('@nrwl/next/babel'),
  ],
  plugins: ['@babel/plugin-transform-runtime'],
};
