import { build } from 'esbuild';

build({
  entryPoints: ['./libs/live-connect/src/LiveConnect.worker.ts'],
  bundle: true,
  outfile: './libs/live-connect/src/LiveConnectBundle.worker.js',
  treeShaking: true,
  minify: true,
  define: {
    global: 'globalThis',
  },
});
