/// <reference types="vitest" />
import { defineConfig, mergeConfig } from 'vitest/config';
// eslint-disable-next-line import/no-relative-packages
import rootViteConfig from '../../vite.config';

export default mergeConfig(
  rootViteConfig,
  defineConfig({
    test: {
      root: __dirname,
      include: ['src/**/*.spec.ts', 'src/**/*.spec.tsx'],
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
