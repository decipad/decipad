const { GenerateSW } = require('workbox-webpack-plugin');

module.exports = () => {
  const options = {
    additionalManifestEntries: ['manifest.json'],
    inlineWorkboxRuntime: true,
    clientsClaim: true,
    skipWaiting: true,
    chunks: [
      'app-with-meta',
      'workspaces',
      'workspace',
      'notebooks',
      'workspace-topbar',
      'sidebar',
      'notebook-list',
      'notebook-topbar',
      'notebook-editor-icon',
      'notebook-editor',
      'onboarding',
    ],
    dontCacheBustURLsMatching: /\/static\/js\/[^.]+\.[^.]+\.chunk\.(js|css)$/,
    cleanupOutdatedCaches: true,
    maximumFileSizeToCacheInBytes: 20_000_000,
    runtimeCaching: [
      {
        urlPattern: ({ request }) =>
          ['script', 'font', 'image', 'manifest', 'style', 'worker'].includes(
            request.destination
          ),
        handler: 'StaleWhileRevalidate',
        options: {
          cacheName: 'immutable-assets-cache',
          expiration: {
            maxAgeSeconds: 60 * 70 * 24 * 30, // 1 month
          },
          matchOptions: {
            ignoreVary: true,
          },
        },
      },
      {
        urlPattern: ({ url }) =>
          url.pathname.startsWith('/api') ||
          url.pathname.startsWith('/graphql'),
        handler: 'NetworkOnly',
      },
    ],
    importScriptsViaChunks: [
      'app-with-meta',
      'workspaces',
      'workspace',
      'notebooks',
      'workspace-topbar',
      'sidebar',
      'notebook-list',
      'notebook-topbar',
      'notebook-editor-icon',
      'notebook-editor',
      'onboarding',
    ],
    swDest: 'service-worker.js',
  };
  // eslint-disable-next-line no-console
  console.log('SW options', options);
  return new GenerateSW(options);
};
