import { createContext, useContext } from 'react';
import { KeyProvider, keyProvider } from '@decipad/import';

export type ExternalKeyProviderContextValue = KeyProvider;

const defaultValue: ExternalKeyProviderContextValue = keyProvider();

export const ExternalKeyProviderContext =
  createContext<ExternalKeyProviderContextValue>(defaultValue);

export const useExternalKeyProvider = (): ExternalKeyProviderContextValue => {
  return useContext(ExternalKeyProviderContext);
};
