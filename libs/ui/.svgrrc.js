// .svgrrc.js
module.exports = {
  jsxRuntime: 'automatic',
  typescript: true,
  dimensions: false,
  titleProp: true,
  memo: true,
  ext: 'tsx',
  replaceAttrValues: {
    '#000': 'currentColor',
  },
  svgProps: { role: 'img' },
};
