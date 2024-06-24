/// <reference types="vitest" />
import { mergeConfig, defineConfig } from 'vitest/config';
// eslint-disable-next-line import/no-relative-packages
import rootViteConfig from '../../vite.config';

import wasm from 'vite-plugin-wasm';
import topLevelAwait from 'vite-plugin-top-level-await';

export default mergeConfig(
  rootViteConfig,
  defineConfig({
    plugins: [wasm(), topLevelAwait()],
    test: {
      root: __dirname,
      include: ['src/**/*.spec.ts'],
      setupFiles: ['@vitest/web-worker', 'fake-indexeddb/auto'],
      globals: true,
      css: true,
      server: {
        deps: {
          inline: [/react-tweet\/.*/],
        },
      },
    },
  })
);
