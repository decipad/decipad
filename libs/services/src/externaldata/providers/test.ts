import { Table } from 'apache-arrow';
import { ExternalKeyRecord } from '@decipad/backendtypes';
import { ProviderOptions } from '.';
import { request } from './request';
import { toTable } from '../to-table';

async function fetch(
  id: string,
  key: ExternalKeyRecord,
  options: ProviderOptions
): Promise<Table> {
  const dataUrl = options.useThirdPartyUrl ? options.useThirdPartyUrl : id;

  const { contentType, body } = await request(dataUrl, key);
  return toTable(contentType, body);
}

export const testdatasource = () => ({
  id: 'testdatasource',
  authorizationUrl: 'https://foo/testdatasource/authorization',
  accessTokenUrl: 'https://foo/testdatasource/token',
  clientId: 'testdatasourceclientid',
  clientSecret: 'testdatasourceclientsecret',
  scope: 'testdatasourcescope',
  authorizationParams: {},
  headers: {},
  fetch,
});
