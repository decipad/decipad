/// <reference types="vitest" />
import { mergeConfig, defineConfig } from 'vitest/config';
import rootViteConfig from '../../vite.config';

export default mergeConfig(
  rootViteConfig,
  defineConfig({
    test: {
      root: __dirname,
      include: ['src/remoteComputerClient.spec.ts'],
      environment: 'jsdom',
      setupFiles: ['@vitest/web-worker'],
    },
  })
);
