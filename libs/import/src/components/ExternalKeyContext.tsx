import { createContext, useContext } from 'react';
import { KeyProvider } from '../types';
import { keyProvider } from '../keyProvider';

export type ExternalKeyProviderContextValue = KeyProvider;

const defaultValue: ExternalKeyProviderContextValue = keyProvider();

export const ExternalKeyProviderContext =
  createContext<ExternalKeyProviderContextValue>(defaultValue);

export const useExternalKeyProvider = (): ExternalKeyProviderContextValue => {
  return useContext(ExternalKeyProviderContext);
};
