import { FC, useCallback, useEffect, useMemo, useState } from 'react';
import { getNodeString, insertText, setNodes } from '@udecode/plate';
import {
  LiveQueryElement,
  TableCellType,
  useTEditorRef,
} from '@decipad/editor-types';
import { pluginStore } from '@decipad/editor-utils';
import { useNodePath } from '@decipad/editor-hooks';
import { useComputer } from '@decipad/react-contexts';
import { Button, LiveConnectionResult, Spinner } from '@decipad/ui';
import { varNamify } from '@decipad/utils';
import { Result } from '@decipad/computer';
import { LiveQueryError } from './LiveQueryError';
import { useLiveQuery } from '../hooks/useLiveQuery';

export interface LiveConnectionCoreProps {
  element: LiveQueryElement;
  deleted: boolean;
  showLiveQueryResults?: boolean;
}

export interface StoreResult {
  result?: Result.Result;
  error?: string;
}

const createStore = () => new WeakMap<LiveQueryElement, StoreResult>();

export const LiveQueryCore: FC<LiveConnectionCoreProps> = ({
  element,
  showLiveQueryResults = false,
}) => {
  const editor = useTEditorRef();
  const computer = useComputer();
  const path = useNodePath(element);

  const liveQuery = useLiveQuery({
    element,
  });
  const { runQuery, status } = liveQuery;

  const onChangeColumnType = useCallback(
    (columnIndex: number, type: TableCellType) => {
      if (path) {
        setNodes<LiveQueryElement>(
          editor,
          {
            columnTypeCoercions: {
              ...element.columnTypeCoercions,
              [columnIndex]: type,
            },
          },
          { at: path }
        );
      }
    },
    [editor, element.columnTypeCoercions, path]
  );

  // sync connection metadata title if needed
  useEffect(() => {
    if (path && liveQuery.status === 'success') {
      const caption = element.children[0];
      const currentTitle = getNodeString(caption);
      if (!currentTitle) {
        const newTitle = 'LiveConnection';
        insertText(
          editor,
          computer.getAvailableIdentifier(varNamify(newTitle), 1),
          { at: [...path, 0] }
        );
      }
    }
  }, [computer, editor, element.children, path, status]);

  // persist results

  const store = useMemo(
    () => pluginStore(editor, 'PLUGIN_LIVE_QUERY_COMPONENT', createStore),
    [editor]
  );

  const [, setVersion] = useState(0);

  useEffect(() => {
    const persistedResult = store.get(element);
    if (status === 'success' && persistedResult?.result !== liveQuery.result) {
      store.set(element, { result: liveQuery.result, error: undefined });
      setVersion((v) => v + 1);
    } else if (
      status === 'error' &&
      persistedResult?.error !== liveQuery.error
    ) {
      store.set(element, {
        result: undefined,
        error: liveQuery.error,
      });
      setVersion((v) => v + 1);
    }
  }, [element, status, store]);

  const {
    result: persistedResult = liveQuery.status === 'success'
      ? liveQuery.result
      : undefined,
    error: persistedError = liveQuery.status === 'error'
      ? liveQuery.error
      : undefined,
  } = store.get(element) ?? {};

  const clearCacheAndRetry = useCallback(() => {
    store.set(element, { result: undefined, error: undefined });
    setVersion((v) => v + 1);
    runQuery();
  }, [element, runQuery, store]);

  return (
    <div contentEditable={false}>
      <Button onClick={runQuery}>Run Query</Button>
      {persistedResult && (
        <LiveConnectionResult
          result={persistedResult}
          onChangeColumnType={onChangeColumnType}
          element={element}
          showLiveQueryResults={showLiveQueryResults}
        ></LiveConnectionResult>
      )}
      {persistedError ? (
        <LiveQueryError
          error={persistedError}
          errorURL={'/docs/'}
          onRetry={clearCacheAndRetry}
        />
      ) : null}
      {status === 'loading' && (
        <div>
          <Spinner />
        </div>
      )}
    </div>
  );
};
