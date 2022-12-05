import { Computer } from '@decipad/computer';
import { ImportElementSource } from '@decipad/editor-types';
import { importFromUnknown } from './importFromUnknown';
import { providers } from './providers';
import { ImportOptions, ImportResult, KeyProvider } from './types';

const internalTryImport = async (
  computer: Computer,
  keyProvider: KeyProvider,
  url: URL,
  providerName?: ImportElementSource,
  options: ImportOptions = {}
): Promise<ImportResult[]> => {
  if (providerName) {
    const provider = providers[providerName as keyof typeof providers];
    if (provider) {
      return provider.import(computer, keyProvider, url, options);
    }
  }
  return importFromUnknown(computer, url, options);
};

export const tryImport = async (
  computer: Computer,
  keyProvider: KeyProvider,
  url: URL,
  provider?: ImportElementSource,
  options: ImportOptions = {}
): Promise<ImportResult[]> => {
  const { identifyIslands, ...restOptions } = options;
  let result = await internalTryImport(
    computer,
    keyProvider,
    url,
    provider,
    options
  );
  if (result.length === 1 && identifyIslands) {
    result = await internalTryImport(
      computer,
      keyProvider,
      url,
      provider,
      restOptions
    );
  }
  return result;
};
