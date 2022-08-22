import { thirdParty } from '@decipad/client-config';
import { stringify as encodeQuery } from 'querystring';

export async function getDataUrlFromDecipadUrl(sheetUrl: URL): Promise<URL> {
  const match = sheetUrl.pathname.match(/^\/.*\.decipad.com\/n\/([^/]+)$/);
  if (!match) {
    throw new Error(`Could not extract sheet id from ${sheetUrl}`);
  }
  const [, sheetId] = match;
  if (!sheetId) {
    throw new Error(`Could not extract sheet id from ${sheetUrl}`);
  }

  const blockId = sheetUrl.hash;

  return new URL(
    `https://content-sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${sheetName}?${qs}`
  );
}
