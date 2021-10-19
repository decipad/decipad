const path = require('path');
const { validateThemeConfig } = require('./validateThemeConfig');

function theme() {
  return {
    name: 'docusaurus-theme-live-codeblock',

    getThemePath() {
      return path.resolve(__dirname, './theme');
    },

    configureWebpack() {
      return {
        resolve: {
          alias: {
            buble: path.resolve(__dirname, './custom-buble.js'),
            '@decipad/utils': path.resolve(
              __dirname,
              '../../../../../libs/utils/src'
            ),
            stream: 'stream-browserify',
          },
        },
      };
    },
  };
}

module.exports = theme;

theme.validateThemeConfig = validateThemeConfig;
