/// <reference types="vitest" />
import { mergeConfig, defineConfig } from 'vitest/config';
// eslint-disable-next-line import/no-relative-packages
import rootViteConfig from '../../vite.config';

export default mergeConfig(
  rootViteConfig,
  defineConfig({
    test: {
      environment: 'jsdom',
      root: __dirname,
      include: ['src/**/*.spec.ts'],
      setupFiles: [
        '@vitest/web-worker',
        'fake-indexeddb/auto',
        // './vite.setup.js',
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
