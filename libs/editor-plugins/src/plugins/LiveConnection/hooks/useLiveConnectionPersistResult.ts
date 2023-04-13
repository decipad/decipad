import { useEffect } from 'react';
import { LiveConnectionElement } from '@decipad/editor-types';
import { ImportResult } from '@decipad/import';
import { useLiveConnectionStore } from '../store/liveConnectionStore';

interface UseLiveConnectionPersistResultProps {
  element: LiveConnectionElement;
  result?: ImportResult;
  error?: Error;
}

export const useLiveConnectionPersistResult = ({
  element,
  result,
  error,
}: UseLiveConnectionPersistResultProps) => {
  // persist results
  const store = useLiveConnectionStore();

  useEffect(() => {
    const persistedResult = store.get(element);
    if (result) {
      if (result.result != null && persistedResult?.result !== result.result) {
        store.set(element, {
          ...persistedResult,
          result: result.result,
        });
      }
      if (
        result.loading != null &&
        persistedResult?.loading !== result.loading
      ) {
        store.set(element, {
          ...persistedResult,
          loading: result.loading,
        });
      }
    }
    if (error && persistedResult?.error !== error) {
      store.set(element, {
        ...persistedResult,
        error,
      });
    }
  }, [element, error, result, store]);
};
