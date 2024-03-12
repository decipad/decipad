import type { ExternalDataSourceProvider } from '@decipad/backendtypes';
import { gsheets } from './gsheets';
import { notion } from './notion';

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

  /**
   * Some OAuth2 providers extra stuff when you get the users access_token
   *
   * notion for example requires the clientId and clientSecret is `Authorization: Basic`
   */
  callbackHeaders?: Record<string, string>;
}

export const providers: Partial<
  Record<ExternalDataSourceProvider, () => Provider>
> = {
  gsheets,
  notion,
};
