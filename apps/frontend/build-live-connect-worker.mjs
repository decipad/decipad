import { build } from 'esbuild';

await build({
  entryPoints: ['../../libs/notebook-computer-bridge/src/notebook/index.ts'],
  bundle: true,
  outfile: '../../libs/notebook-computer-bridge/src/notebook.bundle.js',
  treeShaking: true,
  minify: true,
  metafile: true,
  format: 'esm',
  logLevel: 'info',
  define: {
    global: 'globalThis',
    'process.env.NODE_ENV': '"production"',
  },
});

// Important that this one comes second.
await build({
  entryPoints: [
    '../../libs/notebook-computer-bridge/src/LiveConnect.worker.ts',
  ],
  bundle: true,
  outfile:
    '../../libs/notebook-computer-bridge/src/LiveConnect.worker.bundle.js',
  treeShaking: true,
  minify: true,
  metafile: true,
  format: 'esm',
  logLevel: 'info',
  define: {
    global: 'globalThis',
    'process.env.NODE_ENV': '"production"',
  },
});

// console.log(JSON.stringify(out.metafile));
