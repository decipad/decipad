import { ImportElementSource } from '@decipad/editor-types';

export interface ExternalDataSourceKey {
  resource_uri: string;
  hasToken: boolean;
  lastError?: string;
  createdAt: number;
  expiresAt: number;
  lastUsedAt?: number;
}

export interface ExternalDataSource {
  id: string;
  padId: string;
  provider: ImportElementSource;
  externalId: string;
  dataUrl: string;
  authUrl: string;
  keys: ExternalDataSourceKey[];
}
