import { UserConfig, defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tsconfigPaths from 'vite-tsconfig-paths';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import dotenv from 'dotenv';
// import { VitePWA } from 'vite-plugin-pwa';

dotenv.config();

const serverOptions: UserConfig['server'] = {
  port: 3000,
  open: 'http://localhost:3000/api/auth/8VZFow-238xbFlfKJewgmPLdwIqEPhQvpb7voaWmeI',
  proxy: {
    '/api': {
      target: 'http://localhost:3333',
      changeOrigin: true,
    },
    '/graphql': {
      target: 'http://localhost:3333',
      changeOrigin: true,
    },
  },
};

const plugins = [
  react({
    jsxImportSource: '@emotion/react',
    plugins: [['@swc/plugin-emotion', {}]],
  }),
  tsconfigPaths(),
];

if (process.env.SENTRY_AUTH_TOKEN) {
  plugins.push(
    sentryVitePlugin({
      org: process.env.SENTRY_ORG,
      project: process.env.SENTRY_PROJECT,
      authToken: process.env.SENTRY_AUTH_TOKEN,
      release: {
        name: process.env.GIT_COMMIT_HASH,
        dist: process.env.GIT_COMMIT_HASH,
      },
    })
  );
}

// if (process.env.CI) {
//   plugins.push(
//     VitePWA({
//       injectRegister: 'script-defer',
//       filename: 'service-worker.js',
//       registerType: null,
//       mode: 'development',
//       workbox: {
//         mode: 'development',
//         disableDevLogs: false,
//         sourcemap: false,
//         inlineWorkboxRuntime: true,
//         clientsClaim: true,
//         skipWaiting: true,
//         cleanupOutdatedCaches: true,
//         maximumFileSizeToCacheInBytes: 20_000_000,
//         runtimeCaching: [
//           {
//             urlPattern: ({ request }) =>
//               [
//                 'script',
//                 'font',
//                 'image',
//                 'manifest',
//                 'style',
//                 'worker',
//               ].includes(request.destination),
//             handler: 'StaleWhileRevalidate',
//             options: {
//               cacheName: 'immutable-assets-cache',
//               expiration: {
//                 maxAgeSeconds: 60 * 70 * 24 * 30, // 1 month
//               },
//               matchOptions: {
//                 ignoreVary: true,
//               },
//             },
//           },
//           {
//             urlPattern: ({ url }) =>
//               url.pathname.startsWith('/api') ||
//               url.pathname.startsWith('/graphql'),
//             handler: 'NetworkOnly',
//           },
//         ],
//       },
//     })
//   );
// }

// https://vitejs.dev/config/
export default defineConfig({
  plugins,
  build: {
    sourcemap: true,
    outDir: '../../dist/apps/frontend',
  },
  define: {
    'process.env': {},
    global: 'globalThis',
  },
  server: serverOptions,
  preview: serverOptions,
  worker: {
    plugins: () => [tsconfigPaths()],
  },
});
