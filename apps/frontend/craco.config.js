require('dotenv').config();
const open = require('open');
const configureWebpack = require('../../libs/webpack-config/webpackConfig');

const e2e = !!process.env.DECI_E2E;
const shouldOpen = !e2e;

let devServer = {
  open: false,
  headers: {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, PATCH, OPTIONS',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Credentials': 'true',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Cross-Origin-Embedder-Policy': 'credentialless',
  },
};
if (shouldOpen) {
  devServer.onListening = async () => {
    await open(
      'http://localhost:3000/api/auth/8VZFow-238xbFlfKJewgmPLdwIqEPhQvpb7voaWmeI',
      {
        app: {
          name: process.env.DECI_BROWSER,
        },
      }
    );
  };
}

if (e2e) {
  devServer = {
    ...devServer,
    webSocketServer: false,
  };
}

// Disable error overlay
devServer.client = {
  ...devServer.client,
  overlay: false,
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

if (process.env.DECI_SSR) {
  devServer.proxy['/n'] = {
    target: 'http://localhost:3333',
    changeOrigin: true,
  };
}

module.exports = {
  webpack: {
    configure: configureWebpack({
      configureSentry: true,
      configureServiceWorker: process.env.NODE_ENV === 'production',
    }),
  },
  eslint: { enable: false },
  typescript: { enableTypeChecking: false },
  devServer,
};
