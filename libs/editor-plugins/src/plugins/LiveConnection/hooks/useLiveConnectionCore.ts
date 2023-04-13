import { useCallback, useMemo } from 'react';
import { getNodeString } from '@udecode/plate';
import { LiveConnectionElement, TableCellType } from '@decipad/editor-types';
import { useNodePath } from '@decipad/editor-utils';
import { useLiveConnection } from '@decipad/live-connect';
import {
  useComputer,
  ExternalDataSourceContext,
} from '@decipad/react-contexts';
import { Result } from '@decipad/computer';
import { useSyncLiveConnectionResultToContext } from './useSyncLiveConnectionResultToContext';
import { useLiveConnectionPersistResult } from './useLiveConnectionPersistResult';
import { useLiveConnectionStore } from '../store/liveConnectionStore';
import { useCoreLiveConnectionActions } from './useCoreLiveConnectionActions';
import { useSyncLiveConnectionMetadata } from './useSyncLiveConnectionMetadata';

const MAX_CELL_COUNT = 50_000;

interface UseLiveConnectionCoreProps {
  element: LiveConnectionElement;
  deleted: boolean;
}

interface UseLiveConnectionCoreResult {
  loading: boolean;
  result?: Result.Result;
  authenticate: () => void;
  error?: Error;
  onChangeColumnType: (columnIndex: number, type: TableCellType) => void;
  setIsFirstRowHeader: (isFirstRowHeader: boolean) => void;
  clearCacheAndRetry: () => void;
}

export const useLiveConnectionCore = ({
  element,
  deleted,
}: UseLiveConnectionCoreProps): UseLiveConnectionCoreResult => {
  const computer = useComputer();
  const path = useNodePath(element);

  const { onChangeColumnType, setIsFirstRowHeader, beforeAuthenticate } =
    useCoreLiveConnectionActions({
      path,
      element,
    });
  const { error, result, retry, authenticate } = useLiveConnection(computer, {
    blockId: element.id,
    variableName: getNodeString(element.children[0]),
    url: element.url,
    proxy: element.proxy,
    source: element.source,
    useFirstRowAsHeader: element.isFirstRowHeaderRow,
    columnTypeCoercions: element.columnTypeCoercions,
    jsonPath: element.jsonPath,
    maxCellCount: MAX_CELL_COUNT,
    deleted,
    beforeAuthenticate,
    externalDataSourceContext: ExternalDataSourceContext,
  });
  useSyncLiveConnectionMetadata({ path, element, result });
  useLiveConnectionPersistResult({ element, result, error });
  useSyncLiveConnectionResultToContext({ element });
  const store = useLiveConnectionStore();

  const clearCacheAndRetry = useCallback(() => {
    store.set(element, { result: undefined, error: undefined, loading: true });
    retry();
  }, [element, retry, store]);

  const {
    error: persistedError,
    result: persistedResult,
    loading,
  } = store.get(element) ?? {};

  return useMemo(
    () => ({
      authenticate,
      error: persistedError,
      result: persistedResult,
      loading: loading ?? false,
      onChangeColumnType,
      setIsFirstRowHeader,
      clearCacheAndRetry,
    }),
    [
      authenticate,
      clearCacheAndRetry,
      loading,
      onChangeColumnType,
      persistedError,
      persistedResult,
      setIsFirstRowHeader,
    ]
  );
};
