import { stringify as encodeQuery } from 'qs';
import { Table } from 'apache-arrow';
import { ExternalKeyRecord } from '@decipad/backendtypes';
import { thirdParty } from '@decipad/config';
import { request } from './request';
import { toTable, Sheet } from '../converters/googlesheets';

async function fetch(id: string, key: ExternalKeyRecord): Promise<Table> {
  const qs = encodeQuery({
    majorDimension: 'COLUMNS',
    valueRenderOption: 'UNFORMATTED_VALUE',
    dateTimeRenderOption: 'SERIAL_NUMBER',
  });
  const path = id.split(':').map(encodeURIComponent);
  const [sheetId, sheetName = 'Sheet1'] = path;
  const dataUrl = `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${sheetName}?${qs}`;

  const { body } = await request(dataUrl, key, true);
  return toTable(body as unknown as Sheet);
}

export const googlesheets = () => {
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
