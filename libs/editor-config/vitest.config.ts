/// <reference types="vitest" />
import { defineConfig, mergeConfig } from 'vitest/config';
// eslint-disable-next-line import/no-relative-packages
import rootViteConfig from '../../vite.config';

export default mergeConfig(
  rootViteConfig,
  defineConfig({
    test: {
      root: __dirname,
      include: ['src/**/*.spec.ts'],
      setupFiles: [
        '@vitest/web-worker',
        'fake-indexeddb/auto',
        './vitest.setup.js',
      ],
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
