import { createContext } from 'react';

export type ExternalAuthenticationContextValue = {
  authenticate?: (
    padId: string,
    blockId: string,
    provider: string,
    externalId: string
  ) => void;
};

export const ExternalAuthenticationContext =
  createContext<ExternalAuthenticationContextValue>({});

export const ExternalAuthenticationContextProvider =
  ExternalAuthenticationContext.Provider;
export const ExternalAuthenticationContextConsumer =
  ExternalAuthenticationContext.Consumer;
