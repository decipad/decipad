import { FC, useCallback, useContext, useEffect } from 'react';
import { ConnectionProps } from './types';
import {
  ExecutionContext,
  useNotionConnectionStore,
} from '@decipad/react-contexts';
import { useNotionQuery } from '../hooks';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import { filterNotionQuery } from '../utils';
import {
  columnTypeCoercionsToRec,
  importFromNotion,
  importFromUnknownJson,
} from '@decipad/import';
import { NotionConnection as UINotionConnection } from '@decipad/ui';

export const NotionConnection: FC<ConnectionProps> = ({
  setResultPreview,
  setRawResult,
  typeMapping,
}) => {
  const notionStore = useNotionConnectionStore();

  const { notebook } = useRouteParams(notebooks({}).notebook);
  const { onExecute, info } = useContext(ExecutionContext);

  const execute = useNotionQuery(
    notebook.id,
    notionStore.NotionDatabaseUrl ?? ''
  );

  const runCode = useCallback(async () => {
    const res = await execute();
    if (!res.data?.getNotion) {
      onExecute({
        status: 'error',
        err: 'Could not find query or somthing',
      });
      return;
    }

    const filteredNotion = filterNotionQuery(res.data.getNotion);
    if (!filteredNotion) {
      onExecute({
        status: 'error',
        err: 'Notion response was bad',
      });
      return;
    }

    setRawResult(JSON.stringify(filteredNotion));

    const result = importFromUnknownJson(importFromNotion(filteredNotion), {
      columnTypeCoercions: columnTypeCoercionsToRec(typeMapping),
    });

    notionStore.Set({ latestResult: JSON.stringify(filteredNotion!) });
    setResultPreview(result);
    onExecute({ status: 'success', ok: true });
  }, [
    execute,
    notionStore,
    onExecute,
    setRawResult,
    setResultPreview,
    typeMapping,
  ]);

  useEffect(() => {
    if (info.status === 'run') {
      onExecute({ status: 'unset' });
      runCode();
    }
  }, [info.status, onExecute, runCode]);

  return (
    <UINotionConnection
      notionUrl={notionStore.NotionDatabaseUrl ?? ''}
      setNotionUrl={(NotionDatabaseUrl) =>
        notionStore.Set({ NotionDatabaseUrl })
      }
      status={
        info.status === 'error'
          ? info.err.toString()
          : info.status === 'success'
          ? 'Successfully imported!'
          : undefined
      }
    />
  );
};
