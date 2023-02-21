import { readFile } from 'node:fs/promises';

const searchPaths = [
  'asset-manifest.json',
  'src/http/get-n-000notebookid/asset-manifest.json',
];

export interface Manifest {
  files: { 'main.js': string } & Record<string, string>;
}

export const loadManifest = async () => {
  let manifest: string | undefined;
  for (const path of searchPaths) {
    try {
      // eslint-disable-next-line no-await-in-loop
      manifest = await readFile(path, { encoding: 'utf-8' });
    } catch (err) {
      // do nothing
    }
  }
  if (!manifest) {
    throw new Error(
      `could not find manifest in any of these paths: ${JSON.stringify(
        searchPaths
      )}`
    );
  }
  return JSON.parse(manifest) as Manifest;
};
