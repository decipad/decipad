const { GenerateSW } = require('workbox-webpack-plugin');

module.exports = () =>
  new GenerateSW({
    mode: 'development',
    chunks: [
      'app-with-meta',
      'workspaces',
      'workspace',
      'notebooks',
      'workspace-topbar',
      'sidebar',
      'notebook-list',
      'create-workspace-modal',
      'edit-workspace-modal',
      'notebook-topbar',
      'notebook-editor-icon',
      'notebook-editor',
    ],
    dontCacheBustURLsMatching: /\/static\/js\/[^.]+\.[^.]+\.chunk\.js/,
    cleanupOutdatedCaches: true,
    maximumFileSizeToCacheInBytes: 4_000_000,
  });
