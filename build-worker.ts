import { build } from 'esbuild';
import { polyfillNode } from 'esbuild-plugin-polyfill-node';

build({
  entryPoints: ['./libs/live-connect/src/LiveConnect.worker.ts'],
  bundle: true,
  outfile: './libs/live-connect/src/LiveConnectBundle.worker.js',
  plugins: [polyfillNode()],
  treeShaking: true,
  minify: true,
  define: {
    global: 'self',
  },
});
