import { Provider } from '.';

export const testdatasource = (): Provider => ({
  id: 'testdatasource',
  authorizationUrl: 'https://foo/testdatasource/authorization',
  accessTokenUrl: 'https://foo/testdatasource/token',
  clientId: 'testdatasourceclientid',
  clientSecret: 'testdatasourceclientsecret',
  scope: 'testdatasourcescope',
  authorizationParams: {},
  headers: {},
});
