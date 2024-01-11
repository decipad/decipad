import { build } from 'esbuild';

const out = await build({
  entryPoints: ['./libs/live-connect/src/LiveConnect.worker.ts'],
  bundle: true,
  outfile: './libs/live-connect/src/LiveConnectBundle.worker.js',
  treeShaking: true,
  minify: true,
  metafile: true,
  logLevel: 'info',
  define: {
    global: 'globalThis',
    'process.env.NODE_ENV': '"production"',
  },
});

// console.log(JSON.stringify(out.metafile));
