const open = require('open');
const configureWebpack = require('./configureWebpack');

const e2e = !!process.env.DECI_E2E;
const shouldOpen = !e2e;
let devServer;
if (shouldOpen) {
  devServer = {
    open: {
      target: [
        'http://localhost:3000/api/auth/8VZFow-238xbFlfKJewgmPLdwIqEPhQvpb7voaWmeI',
      ],
      app: {
        name: open.apps.chrome,
      },
    },
  };
} else {
  devServer = {
    open: false,
  };
}

devServer = {
  ...devServer,
  hot: !e2e,
  liveReload: !e2e,
  webSocketServer: !e2e,
};

devServer.proxy = {
  '/api': {
    target: 'http://localhost:3333',
    changeOrigin: true,
  },
  '/graphql': {
    target: 'http://localhost:3333',
    changeOrigin: true,
  },
};

console.log('dev server', devServer);

module.exports = {
  webpack: {
    configure: configureWebpack,
  },
  eslint: { enable: false },
  typescript: { enableTypeChecking: false },
  devServer,
};
