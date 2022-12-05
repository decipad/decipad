import { googlesheets } from './googlesheets';
import { testdatasource } from './test';

export interface ProviderOptions {
  useThirdPartyUrl?: string;
}

export interface Provider {
  id: string;
  accessTokenUrl: string;
  authorizationUrl: string;
  clientId: string;
  clientSecret: string;
  scope: string;
  authorizationParams: Record<string, string>;
  headers: Record<string, string>;
}

export const providers: Record<string, () => Provider> = {
  testdatasource,
  googlesheets,
};
