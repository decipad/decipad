import { ImportElementSource } from '@decipad/editor-types';
import { useMemo, useCallback, FC, PropsWithChildren, useState } from 'react';
import { keyProvider as createKeyProvider } from '@decipad/import';
import {
  ExternalKeyProviderContext,
  ExternalKeyProviderContextValue,
} from './ExternalKeyContext';
import { MissingKeyDialogue } from './MissingKeyDialogue';

export const ExternalKeyProvider: FC<PropsWithChildren> = ({ children }) => {
  const keyProvider = useMemo(() => createKeyProvider(), []);

  const [isMissingKey, setIsMissingKey] = useState<
    ImportElementSource | undefined
  >();

  const onMissingKey = useCallback((provider: ImportElementSource) => {
    setIsMissingKey(provider);
  }, []);

  const keyProviderValue: ExternalKeyProviderContextValue = useMemo(
    () => ({
      async getKey(provider) {
        const key = keyProvider.getKey(provider);
        if (!key) {
          onMissingKey(provider);
        }
        return key;
      },
    }),
    [keyProvider, onMissingKey]
  );

  return (
    <ExternalKeyProviderContext.Provider value={keyProviderValue}>
      {isMissingKey && <MissingKeyDialogue provider={isMissingKey} />}
      {children}
    </ExternalKeyProviderContext.Provider>
  );
};
