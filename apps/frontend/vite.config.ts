import type { UserConfig } from 'vite';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tsconfigPaths from 'vite-tsconfig-paths';
import { sentryVitePlugin } from '@sentry/vite-plugin';
import removeAttr from 'react-remove-attr';
import dotenv from 'dotenv';

dotenv.config();

const e2eTesting = !!process.env.DECI_E2E || !!process.env.JEST_WORKER_ID;

// eslint-disable-next-line no-console
console.log(
  `Vite config: Running in ${e2eTesting ? 'test' : 'dev or prod'} mode`
);

const serverOptions: UserConfig['server'] = {
  port: 3000,
  fs: {
    cachedChecks: false,
  },
  open: !e2eTesting
    ? 'http://localhost:3000/api/auth/8VZFow-238xbFlfKJewgmPLdwIqEPhQvpb7voaWmeI'
    : undefined,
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
  hmr: !e2eTesting,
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

if (!e2eTesting && process.env.NODE_ENV === 'production') {
  plugins.unshift(
    removeAttr({
      extensions: ['tsx'],
      attributes: ['data-testid'],
    })
  );
}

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
