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
      'editor-plot',
      'static/media/ABCDiatype-BoldItalic.woff',
      'static/media/ABCDiatype-Medium.woff',
      'static/media/ABCDiatype-Bold.woff',
      'static/media/ABCDiatype-RegularItalic.woff',
      'static/media/ABCDiatype-Regular.woff',
      'static/media/ABCDiatypeMono-Regular.woff',
      'static/media/ABCDiatype-BoldItalic.woff2',
      'static/media/ABCDiatype-Medium.woff2',
      'static/media/ABCDiatype-Bold.woff2',
      'static/media/ABCDiatype-RegularItalic.woff2',
      'static/media/ABCDiatype-Regular.woff2',
      'static/media/ABCDiatypeMono-Regular.woff2',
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
      'static/media/ABCDiatype-BoldItalic.woff',
      'static/media/ABCDiatype-Medium.woff',
      'static/media/ABCDiatype-Bold.woff',
      'static/media/ABCDiatype-RegularItalic.woff',
      'static/media/ABCDiatype-Regular.woff',
      'static/media/ABCDiatypeMono-Regular.woff',
      'static/media/ABCDiatype-BoldItalic.woff2',
      'static/media/ABCDiatype-Medium.woff2',
      'static/media/ABCDiatype-Bold.woff2',
      'static/media/ABCDiatype-RegularItalic.woff2',
      'static/media/ABCDiatype-Regular.woff2',
      'static/media/ABCDiatypeMono-Regular.woff2',
    ],
    swDest: 'service-worker.js',
  };
  // eslint-disable-next-line no-console
  console.log('SW options', options);
  return new GenerateSW(options);
};
