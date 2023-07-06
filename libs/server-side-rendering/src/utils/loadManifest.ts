/* eslint-disable import/no-extraneous-dependencies */
import { APIGatewayProxyEventV2 as APIGatewayProxyEvent } from 'aws-lambda';
import { fetch } from '@decipad/fetch';
import { baseUrlFromReq } from './baseUrlFromReq';

export interface Manifest {
  files: {
    'main.js': string;
  } & Record<string, string>;
}
const tryLoadingRemoteManifest = async (
  req: APIGatewayProxyEvent
): Promise<Manifest> => {
  // console.log(process.cwd());
  // if (await canAccess('asset-manifest.json')) {
  //   return JSON.parse(
  //     await readFile('asset-manifest.json', { encoding: 'utf-8' })
  //   );
  // }
  // if (await canAccess('src/http/get-n-000notebookid/asset-manifest.json')) {
  //   return JSON.parse(
  //     await readFile('src/http/get-n-000notebookid/asset-manifest.json', {
  //       encoding: 'utf-8',
  //     })
  //   );
  // }
  const base = baseUrlFromReq(req);
  const manifestUrl = new URL('/asset-manifest.json', base);
  // eslint-disable-next-line no-console
  console.log(`fetching manifest from ${manifestUrl.toString()}`);
  const res = await fetch(manifestUrl);
  if (!res.ok) {
    throw new Error(`Error requesting manifest: ${await res.text()}`);
  }
  return res.json();
};

export const loadManifest = async (
  req: APIGatewayProxyEvent
): Promise<Manifest> => {
  try {
    return await tryLoadingRemoteManifest(req);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.warn('failed loading manifest from remote', err);
    return {
      files: {
        'main.js': '/static/js/bundle.js',
      },
    };
  }
};
