import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tsconfigPaths from 'vite-tsconfig-paths';
import wasm from 'vite-plugin-wasm';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    wasm(),
    react({
      jsxImportSource: '@emotion/react',
      plugins: [['@swc/plugin-emotion', {}]],
    }),
    tsconfigPaths(),
  ],
  define: {
    'process.env': {},
    global: 'globalThis',
  },
  server: {
    port: 3001,
    open: 'http://localhost:3001/api/auth/8VZFow-238xbFlfKJewgmPLdwIqEPhQvpb7voaWmeI?redirect=/performance',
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
  },
});
