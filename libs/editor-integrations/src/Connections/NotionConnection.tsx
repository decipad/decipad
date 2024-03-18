import { FC, useCallback, useContext, useEffect, useState } from 'react';
import { ConnectionProps } from './types';
import {
  ExecutionContext,
  useNotionConnectionStore,
} from '@decipad/react-contexts';
import { useNotionQuery } from '../hooks';
import { useRouteParams } from 'typesafe-routes/react-router';
import { notebooks } from '@decipad/routing';
import {
  columnTypeCoercionsToRec,
  importDatabases,
  importFromNotion,
  importFromUnknownJson,
} from '@decipad/import';
import { NotionConnection as UINotionConnection } from '@decipad/ui';
import {
  useCreateExternalDataLinkMutation,
  useGetExternalDataSourcesWorkspaceQuery,
} from '@decipad/graphql-client';

export const NotionConnection: FC<ConnectionProps> = ({
  setResultPreview,
  setRawResult,
  typeMapping,
  workspaceId,
}) => {
  const { NotionDatabaseUrl, AvailableDatabases, Set } =
    useNotionConnectionStore((s) => ({
      NotionDatabaseUrl: s.NotionDatabaseUrl ?? '',
      Set: s.Set,
      AvailableDatabases: s.AvailableDatabases,
    }));

  const [{ data }] = useGetExternalDataSourcesWorkspaceQuery({
    variables: {
      workspaceId,
    },
  });

  const [, createDataLink] = useCreateExternalDataLinkMutation();

  const [isUsingPrivate, setIsUsingPrivate] = useState(false);
  const [externalDataId, setExternalDataId] = useState('');

  const { notebook } = useRouteParams(notebooks({}).notebook);
  const { onExecute, info } = useContext(ExecutionContext);

  const execute = useNotionQuery(notebook.id, NotionDatabaseUrl);

  const runCode = useCallback(async () => {
    if (isUsingPrivate) {
      const res = await createDataLink({
        externalDataId,
        name: NotionDatabaseUrl,
        url: NotionDatabaseUrl,
      });

      const dataLink = res.data?.createExternalDataLink;
      if (dataLink == null) {
        throw new Error('bruh');
      }

      const myFetch = await fetch(
        `${window.location.origin}/api/externaldatasources/${externalDataId}/data?url=${dataLink.url}`
      );

      const jsonRes = await myFetch.json();

      const notionImported = importFromNotion(jsonRes);
      const result = importFromUnknownJson(notionImported, {});

      setRawResult(JSON.stringify(jsonRes));
      Set({ latestResult: JSON.stringify(jsonRes) });

      setResultPreview(result);
      onExecute({ status: 'success', ok: true });
      return;
    }

    const res = await execute();
    if (!res.data?.getNotion) {
      onExecute({
        status: 'error',
        err: 'Could not find query or somthing',
      });
      return;
    }

    setRawResult(JSON.stringify(res.data.getNotion));

    const result = importFromUnknownJson(
      importFromNotion(JSON.parse(res.data.getNotion)),
      {
        columnTypeCoercions: columnTypeCoercionsToRec(typeMapping),
      }
    );

    Set({ latestResult: res.data.getNotion });
    setResultPreview(result);
    onExecute({ status: 'success', ok: true });
  }, [
    NotionDatabaseUrl,
    Set,
    createDataLink,
    execute,
    externalDataId,
    isUsingPrivate,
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

  useEffect(() => {
    async function getDatabases() {
      const myFetch = await fetch(
        `${window.location.origin}/api/externaldatasources/${externalDataId}/data?url=search`
      );

      const jsonRes = await myFetch.json();
      Set({ AvailableDatabases: importDatabases(jsonRes) });
    }

    //
    // Get all the notion databases in the users
    // notion workspace.
    //

    if (!isUsingPrivate) {
      return;
    }

    getDatabases();
  }, [externalDataId, isUsingPrivate, Set]);

  return (
    <>
      {data?.getExternalDataSourcesWorkspace.map((source) => (
        <div>
          {source.name}{' '}
          <input
            type="checkbox"
            value={String(isUsingPrivate)}
            onChange={(e) => {
              setIsUsingPrivate(Boolean(e.target.value));

              if (e.target.value) {
                setExternalDataId(source.id);
              }
            }}
          />
        </div>
      ))}
      <div css={{ display: 'flex', flexDirection: 'column' }}>
        {AvailableDatabases.map((databases) => (
          <div>{databases.name}</div>
        ))}
      </div>
      <UINotionConnection
        notionUrl={NotionDatabaseUrl}
        setNotionUrl={(n) => Set({ NotionDatabaseUrl: n })}
        status={
          info.status === 'error'
            ? info.err.toString()
            : info.status === 'success'
            ? 'Successfully imported!'
            : undefined
        }
      />
    </>
  );
};
