interface BaseProvider {
  id: string;
  accessTokenUrl: string;
  authorizationUrl: string;
  clientId: string;
  clientSecret: string;
  scope: string;
  authorizationParams: Record<string, string>;
  headers: Record<string, string>;

  /**
   * Extra headers to send to OAuth provider during data fetching stage.
   */
  dataHeaders?: Record<string, string>;

  getAccessToken: (code: string) => Promise<{
    accessToken: string;
    tokenType: string;

    resourceName: string;
    resourceId: string;

    scope?: string;
    refreshToken?: string;
    expiresAt?: string;
  }>;
}

export interface NotionProvider extends BaseProvider {
  type: 'notion';
  getAllDatabases: (
    authHeaders: Record<string, string>
  ) => Promise<Array<object>>;
}

export interface GoogleSheetProvider extends BaseProvider {
  type: 'gsheets';
}
