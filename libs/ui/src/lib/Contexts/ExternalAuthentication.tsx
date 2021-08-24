import { createContext } from 'react';

interface AuthenticateOptions {
  authUrl: string;
  padId: string;
  blockId: string;
  provider: string;
  externalId: string;
  externalDataSourceId?: string;
}

export type ExternalAuthenticationContextValue = {
  authenticate?: (options: AuthenticateOptions) => void;
};

export const ExternalAuthenticationContext =
  createContext<ExternalAuthenticationContextValue>({});

export const ExternalAuthenticationContextProvider =
  ExternalAuthenticationContext.Provider;
export const ExternalAuthenticationContextConsumer =
  ExternalAuthenticationContext.Consumer;
