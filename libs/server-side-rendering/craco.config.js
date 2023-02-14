const path = require('path');
const webpack = require('webpack');

const {
  configureWebpack: frontendDefaultConfigureWebpack,
} = require('../../apps/frontend/craco.config');

const excludePlugins = ['GenerateSW'];

const shouldIncludePlugin = (plugin) => {
  const pluginName = plugin.constructor?.name;

  return !excludePlugins.includes(pluginName);
};

const configureWebpack = (_config) => {
  const config = frontendDefaultConfigureWebpack(_config);
  config.entry = path.resolve(path.join(__dirname, 'src', 'index.ts'));
  config.output = {
    ...config.output,
    filename: 'index.js',
  };

  config.target = 'node';
  config.node = false;
  config.resolve.fallback = {
    canvas: false,
  };

  config.module = {
    ...config.module,
    parser: {
      ...config.module?.parser,
      javascript: {
        ...config.module?.parser?.javascript,
        dynamicImportMode: 'eager',
      },
    },
  };

  config.plugins = [...config.plugins.filter(shouldIncludePlugin)];
  console.log(config);
  return config;
};

module.exports = {
  webpack: {
    configure: configureWebpack,
  },
  eslint: { enable: false },
  typescript: { enableTypeChecking: false },
  devServer: {
    open: false,
  },
};
