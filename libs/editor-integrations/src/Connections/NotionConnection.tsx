import { FC, Suspense, useEffect, useState } from 'react';
import { ConnectionProps } from './types';
import {
  useExecutionContext,
  useNotionConnectionStore,
} from '@decipad/react-contexts';
import {
  columnTypeCoercionsToRec,
  importDatabases,
  importFromNotion,
  importFromUnknownJson,
} from '@decipad/import';
import {
  Divider,
  InputField,
  LoadingIndicator,
  MenuItem,
  MenuList,
  cssVar,
  p13Bold,
} from '@decipad/ui';
import { useGetExternalDataSourcesWorkspaceQuery } from '@decipad/graphql-client';
import styled from '@emotion/styled';
import assert from 'assert';
import { getNotionDbLink } from '../utils';
import { Link } from 'react-router-dom';
import { workspaces } from '@decipad/routing';

const Styles = {
  OuterWrapper: styled.div({
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  }),

  Wrapper: styled.div({
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  }),

  Trigger: styled.div({
    display: 'flex',
    justifyContent: 'space-between',
    borderRadius: '6px',
    height: '32px',
    border: `1px solid ${cssVar('borderSubdued')}`,
    padding: '8px',
    svg: { width: '16px', height: '16px' },
  }),

  Link: styled.span({
    ':hover': {
      textDecoration: 'underline',
    },
  }),
};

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

  if (notionConnections.length === 0) {
    return (
      <Link
        to={
          workspaces({}).workspace({ workspaceId }).connections({}).services({})
            .$
        }
      >
        <Styles.Link>No Notion Connections. Click to create one.</Styles.Link>
      </Link>
    );
  }

  return (
    <div>
      <p css={p13Bold}>
        Connect a Notion Database from a Workspace Connection.
      </p>
      <MenuList
        root
        dropdown
        open={open}
        onChangeOpen={setOpen}
        trigger={
          <Styles.Trigger>
            {externalDataName ?? 'Select Notion Connection...'}
          </Styles.Trigger>
        }
      >
        {notionConnections
          .filter((c) => c.name !== 'TEMP_CONNECTION')
          .map((conn) => (
            <MenuItem
              key={conn.id}
              onSelect={() =>
                setter({
                  ExternalDataId: conn.id,
                  ExternalDataName: conn.name,
                  mode: 'private',
                })
              }
            >
              {conn.name}
            </MenuItem>
          ))}
      </MenuList>
    </div>
  );
};

const NotionPrivateDatabases: FC<ConnectionProps> = () => {
  const [open, setOpen] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const [
    externalDataId,
    databaseName,
    availableDatabases,
    lastFetched,
    setter,
  ] = useNotionConnectionStore((s) => [
    s.ExternalDataId,
    s.DatabaseName,
    s.AvailableDatabases,
    s.lastFetchedDatabasesFor,
    s.Set,
  ]);

  useEffect(() => {
    async function getDatabases() {
      setIsFetching(true);

      const myFetch = await fetch(
        `${window.location.origin}/api/externaldatasources/${externalDataId}/data?url=getAllDatabases`
      );

      const jsonRes = await myFetch.json();
      setter({
        AvailableDatabases: importDatabases(jsonRes),
        lastFetchedDatabasesFor: externalDataId,
      });

      setIsFetching(false);
    }

    if (externalDataId == null) {
      return;
    }

    const hasFetchedForExternalData =
      lastFetched != null && lastFetched === externalDataId;

    if (!isFetching && !hasFetchedForExternalData) {
      getDatabases();
    }
  }, [setter, externalDataId, lastFetched, isFetching]);

  function getTriggerChildren() {
    if (isFetching) {
      return <LoadingIndicator />;
    }

    if (databaseName == null) {
      return 'Select Database';
    }

    if (databaseName != null && databaseName.length === 0) {
      return 'Unnamed Database';
    }

    return databaseName;
  }

  if (externalDataId == null) {
    return null;
  }

  return (
    <MenuList
      root
      dropdown
      open={open}
      onChangeOpen={setOpen}
      trigger={<Styles.Trigger>{getTriggerChildren()}</Styles.Trigger>}
    >
      {availableDatabases.map((db) => (
        <MenuItem
          key={db.id}
          onSelect={() =>
            setter({
              DatabaseId: db.id,
              DatabaseName: db.name,
              mode: 'private',
            })
          }
        >
          {db.name.length > 0 ? db.name : 'Unnamed Database'}
        </MenuItem>
      ))}
    </MenuList>
  );
};

const NotionPublicDatabase: FC<ConnectionProps> = () => {
  const [notionDatabaseUrl, setter] = useNotionConnectionStore((s) => [
    s.NotionDatabaseUrl,
    s.Set,
  ]);

  return (
    <InputField
      type="text"
      value={notionDatabaseUrl ?? ''}
      placeholder="Database URL"
      onChange={(e) => setter({ NotionDatabaseUrl: e, mode: 'public' })}
    />
  );
};

async function notionResponseToDeciResult(
  notionResponse: Response,
  props: ConnectionProps
) {
  const state = useNotionConnectionStore.getState();
  const notionResult = await notionResponse.json();

  const importedNotion = importFromNotion(notionResult);
  const rawStringResult = JSON.stringify(notionResult);
  const deciRes = importFromUnknownJson(importedNotion, {
    columnTypeCoercions: columnTypeCoercionsToRec(props.typeMapping),
  });

  props.setRawResult(rawStringResult);
  state.Set({ latestResult: rawStringResult });
  props.setResultPreview(deciRes);
}

async function runPrivateIntegration(props: ConnectionProps) {
  const state = useNotionConnectionStore.getState();
  assert(state.mode === 'private');

  if (state.ExternalDataId == null || state.DatabaseId == null) {
    throw new Error('You must select a data source and a database');
  }

  const notionQuery = await fetch(
    `${window.location.origin}/api/externaldatasources/${
      state.ExternalDataId
    }/data?url=${getNotionQueryDbLink(state.DatabaseId)}&method=POST`
  );

  notionResponseToDeciResult(notionQuery, props);
}
async function runPublicIntegration(props: ConnectionProps) {
  const state = useNotionConnectionStore.getState();
  assert(state.mode === 'public');

  if (state.NotionDatabaseUrl == null) {
    throw new Error('Database URL is invalid');
  }

  const id = getNotionDbLink(state.NotionDatabaseUrl);
  if (id == null) {
    throw new Error('Database URL is invalid');
  }

  const publicNotionQuery = await fetch(
    `${window.location.origin}/api/externaldatasources/notion/${id}/data`
  );

  notionResponseToDeciResult(publicNotionQuery, props);
}

export const NotionConnection: FC<ConnectionProps> = (props) => {
  const { onExecute, info } = useExecutionContext();
  const [mode] = useNotionConnectionStore((s) => [s.mode]);

  const runCode = async () => {
    const state = useNotionConnectionStore.getState();

    try {
      if (state.mode === 'public') {
        await runPublicIntegration(props);
      } else if (state.mode === 'private') {
        await runPrivateIntegration(props);
      } else {
        onExecute({ status: 'error', err: 'You must fill in the fields' });
      }
    } catch (e) {
      if (e instanceof Error) {
        onExecute({ status: 'error', err: e });
      } else {
        throw e;
      }
    }
  };

  useEffect(() => {
    if (info.status === 'run') {
      onExecute({ status: 'unset' });
      runCode();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [info.status, onExecute]);

  if (props.isEditing && mode === 'private') {
    return (
      <Styles.OuterWrapper>
        <Styles.Wrapper>
          <Suspense>
            <WorkspaceNotionConnections {...props} />
            <NotionPrivateDatabases {...props} />
          </Suspense>
        </Styles.Wrapper>
      </Styles.OuterWrapper>
    );
  }

  if (props.isEditing && mode !== 'private') {
    return (
      <Styles.OuterWrapper>
        <Styles.Wrapper>
          <NotionPublicDatabase {...props} />
        </Styles.Wrapper>
      </Styles.OuterWrapper>
    );
  }

  return (
    <Styles.OuterWrapper>
      <Styles.Wrapper>
        <Suspense>
          <WorkspaceNotionConnections {...props} />
          <NotionPrivateDatabases {...props} />
        </Suspense>
      </Styles.Wrapper>

      <Divider />

      <Styles.Wrapper>
        <p css={p13Bold}>Or connect to a Public Notion Database.</p>
        <NotionPublicDatabase {...props} />
      </Styles.Wrapper>
    </Styles.OuterWrapper>
  );
};
