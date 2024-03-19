import { FC, Suspense, useEffect, useState } from 'react';
import { ConnectionProps } from './types';
import {
  useExecutionContext,
  useNotionConnectionStore,
} from '@decipad/react-contexts';
import {
  importDatabases,
  importFromNotion,
  importFromUnknownJson,
} from '@decipad/import';
import { LoadingIndicator } from '@decipad/ui';
import * as Popover from '@radix-ui/react-popover';
import {
  useCreateExternalDataLinkMutation,
  useGetExternalDataSourcesWorkspaceQuery,
} from '@decipad/graphql-client';

const getNotionQueryDbLink = (databaseId: string) =>
  `https://api.notion.com/v1/databases/${databaseId}/query`;

const WorkspaceNotionConnections: FC<ConnectionProps> = ({ workspaceId }) => {
  const [open, setOpen] = useState(false);

  const [{ data }] = useGetExternalDataSourcesWorkspaceQuery({
    variables: {
      workspaceId,
    },
  });

  const [externalDataName, setter] = useNotionConnectionStore((s) => [
    s.ExternalDataName,
    s.Set,
  ]);

  const notionConnections =
    data?.getExternalDataSourcesWorkspace.filter(
      (conn) => conn.provider === 'notion'
    ) ?? [];

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger>
        <div>{externalDataName ?? 'Select connection'}</div>
      </Popover.Trigger>
      <Popover.Content>
        <div css={{ display: 'flex', flexDirection: 'column' }}>
          {notionConnections.map((conn) => (
            <div
              key={conn.id}
              onClick={() =>
                setter({ ExternalDataId: conn.id, ExternalDataName: conn.name })
              }
            >
              {conn.name}
            </div>
          ))}
        </div>
      </Popover.Content>
    </Popover.Root>
  );
};

const NotionPrivateDatabases: FC<ConnectionProps> = () => {
  const [open, setOpen] = useState(false);

  const [externalDataId, databaseName, availableDatabases, setter] =
    useNotionConnectionStore((s) => [
      s.ExternalDataId,
      s.DatabaseName,
      s.AvailableDatabases,
      s.Set,
    ]);

  useEffect(() => {
    async function getDatabases() {
      const myFetch = await fetch(
        `${window.location.origin}/api/externaldatasources/${externalDataId}/data?url=search`
      );

      const jsonRes = await myFetch.json();
      setter({ AvailableDatabases: importDatabases(jsonRes) });
    }

    //
    // Get all the notion databases in the users
    // notion workspace.
    //
    getDatabases();
  }, [setter, externalDataId]);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger>
        <div>{databaseName ?? 'Select database'}</div>
      </Popover.Trigger>
      <Popover.Content>
        <div css={{ display: 'flex', flexDirection: 'column' }}>
          {availableDatabases.map((db) => (
            <div
              key={db.id}
              onClick={() =>
                setter({ DatabaseId: db.id, DatabaseName: db.name })
              }
            >
              {db.name}
            </div>
          ))}
        </div>
      </Popover.Content>
    </Popover.Root>
  );
};

export const NotionConnection: FC<ConnectionProps> = (props) => {
  const { setResultPreview, setRawResult } = props;

  const [externalDataId, databaseName, databaseId, setter] =
    useNotionConnectionStore((s) => [
      s.ExternalDataId,
      s.DatabaseName,
      s.DatabaseId,
      s.Set,
    ]);

  const [, createDataLink] = useCreateExternalDataLinkMutation();
  const { onExecute, info } = useExecutionContext();

  const runCode = async () => {
    if (externalDataId == null || databaseName == null || databaseId == null) {
      onExecute({ status: 'error', err: 'You must select a database' });
      return;
    }

    const res = await createDataLink({
      externalDataId,
      name: databaseName,
      url: getNotionQueryDbLink(databaseId),
    });

    const dataLink = res.data?.createExternalDataLink;
    if (dataLink == null) {
      throw new Error('bruh');
    }

    const notionQuery = await fetch(
      `${window.location.origin}/api/externaldatasources/${externalDataId}/data?externalDataLinkId=${dataLink.id}`
    );

    const notionQueryRes = await notionQuery.json();

    const notionImported = importFromNotion(notionQueryRes);
    const result = importFromUnknownJson(notionImported, {});

    const stringifiedNotionRes = JSON.stringify(notionQueryRes);

    setRawResult(stringifiedNotionRes);
    setter({ latestResult: stringifiedNotionRes });

    setResultPreview(result);
    onExecute({ status: 'success', ok: true });
  };

  useEffect(() => {
    if (info.status === 'run') {
      onExecute({ status: 'unset' });
      runCode();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [info.status, onExecute]);

  return (
    <div>
      <Suspense fallback={<LoadingIndicator />}>
        <WorkspaceNotionConnections {...props} />
      </Suspense>
      <NotionPrivateDatabases {...props} />
    </div>
  );
};
