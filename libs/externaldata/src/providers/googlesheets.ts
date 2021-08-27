import { stringify as encodeQuery } from 'qs';
import { Table } from '@apache-arrow/es5-cjs';
import { ExternalKeyRecord } from '@decipad/backendtypes';
import { thirdParty } from '@decipad/config';
import { request } from '../http/request';
import { toTable, Sheet } from '../converters/googlesheets';
import { Provider } from '.';
import { renewKey } from './renew-key';

async function fetch(
  id: string,
  key: ExternalKeyRecord,
  provider: Provider
): Promise<Table> {
  const qs = encodeQuery({
    majorDimension: 'COLUMNS',
    valueRenderOption: 'UNFORMATTED_VALUE',
    dateTimeRenderOption: 'FORMATTED_STRING',
  });
  const path = id.split(':').map(encodeURIComponent);
  const [sheetId, sheetName = 'Sheet1'] = path;
  const dataUrl = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${sheetName}?${qs}`;

  try {
    const { body } = await request(dataUrl, key, true);
    return toTable(body as unknown as Sheet);
  } catch (err) {
    console.log('error:', err.code);
    if (err.code === 401) {
      // try to renew the key and try again
      console.log('trying to renew key');
      const newKey = await renewKey(key, provider);
      if (newKey) {
        return fetch(id, newKey, provider);
      }
    }
    throw err;
  }
}

export const googlesheets = (): Provider => {
  const config = thirdParty();
  return {
    id: 'googlesheets',
    authorizationUrl: 'https://accounts.google.com/o/oauth2/auth',
    accessTokenUrl: 'https://accounts.google.com/o/oauth2/token',
    clientId: config.google.sheets.clientId,
    clientSecret: config.google.sheets.clientSecret,
    scope: 'https://www.googleapis.com/auth/spreadsheets.readonly',
    authorizationParams: {
      response_type: 'code',
      access_type: 'offline',
    },
    headers: {},
    fetch,
  };
};
