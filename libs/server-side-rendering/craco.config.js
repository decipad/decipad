const path = require('path');
const { EnvironmentPlugin, ProvidePlugin } = require('webpack');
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
  config.entry.main = path.resolve(path.join(__dirname, 'src'));
  config.output = {
    ...config.output,
    // filename: 'index.js',
    libraryTarget: 'commonjs',
    compareBeforeEmit: true,
  };

  config.target = 'node';
  config.node = false;
  config.resolve.fallback = {
    canvas: false,
  };

  config.module = {
    ...config.module,
    //   parser: {
    //     ...config.module?.parser,
    //     javascript: {
    //       ...config.module?.parser?.javascript,
    //       dynamicImportMode: 'eager',
    //     },
    //   },
    rules: [...config.module.rules, { test: /\.html$/, use: 'raw-loader' }],
  };

  config.resolve.alias = {
    ...config.resolve.alias,
    'react-datepicker/dist/react-datepicker.css': false,
    '@excalidraw/excalidraw': false,
  };

  config.plugins = config.plugins.filter(shouldIncludePlugin);

  // config.mode = 'development';
  // config.optimization = {};

  // console.log(config);
  return config;
};

module.exports = {
  webpack: {
    configure: configureWebpack,
  },
  eslint: { enable: false },
  typescript: { enableTypeChecking: false },
  devServer: {
    port: 2999,
    devMiddleware: {
      writeToDisk: true,
    },
    open: false,
  },
};
