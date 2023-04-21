import { FC, useCallback, useMemo } from 'react';

import {
  DatabaseConnectionScreen,
  DatabaseQuery,
  Dialog,
  IntegrationModalDialog,
  WrapperIntegrationModalDialog,
} from '@decipad/ui';
import {
  ELEMENT_LIVE_CONNECTION,
  ELEMENT_LIVE_QUERY,
  ImportElementSource,
  useTEditorRef,
} from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate';
import { css } from '@emotion/react';
import { useSession } from 'next-auth/react';
import { ExternalProvider } from '@decipad/graphql-client';
import { LiveQueryCore } from 'libs/editor-plugins/src/plugins/LiveQuery/components/LiveQueryCore';
import { useEditorElements } from '../hooks';
import { insertLiveConnection } from '../InteractiveParagraph';
import { insertLiveQueryBelow } from '../utils';
import {
  attemptConnection,
  fetchQuery,
  ProviderList,
  useConnectionStore,
} from '.';

// Note: Some of these names were not set, we might need to review this mapping
const providerTitle = {
  default: 'Import Data',
  [ExternalProvider.Gsheets]: 'GSheetDataSet',
  [ExternalProvider.Mysql]: 'MySQLDataSet',
  [ExternalProvider.Csv]: 'FileDataSet',
  [ExternalProvider.Json]: 'WebAPIDataSet',
  [ExternalProvider.Mariadb]: 'MariaDBDataSet',
  [ExternalProvider.Mongodb]: 'MongoDBDataSet',
  [ExternalProvider.Mssql]: 'MSSQLDataSet',
  [ExternalProvider.Redshift]: 'RedshiftDataSet',
  [ExternalProvider.Postgresql]: 'PostGresDataSet',
  [ExternalProvider.Oracledb]: 'OracleDBDataSet',
  [ExternalProvider.Arrow]: 'OtherSQLDataSet',
  [ExternalProvider.Cockroachdb]: 'OtherSQLDataSet',
  [ExternalProvider.Decipad]: 'DecipadDataSet',
  [ExternalProvider.Sqlite]: 'OtherSQLDataSet',
};

export const AddConnection: FC = () => {
  const liveResultWrapperStyles = css({
    width: '740px',
    paddingLeft: '32px',
    paddingRight: '32px',
  });

  const store = useConnectionStore();

  const editor = useTEditorRef();
  const computer = useComputer();
  const session = useSession();

  const liveConnections = useEditorElements(ELEMENT_LIVE_CONNECTION);
  const liveQueries = useEditorElements(ELEMENT_LIVE_QUERY);

  const liveConnectionIDs: Array<[string, string]> = useMemo(
    () => liveConnections.map((v) => [v.id, getNodeString(v.children[0])]),
    [liveConnections]
  );

  const connectionTitle = useMemo(() => {
    return store.connectionType
      ? providerTitle[store.connectionType] || providerTitle.default
      : providerTitle.default;
  }, [store.connectionType]);

  // Handles creation of connection and queries as the user moves through
  // the dialog.
  const onConnectDb = useCallback(async () => {
    if (!session.data?.user?.id) return;

    if (store.stage === 'connect' && store.connectionType) {
      if (store.dbOptions.dbConnType === 'existing-conn') {
        const existingLiveCon = liveConnections.find(
          (l) => l.id === store.dbOptions.existingConn.id
        );

        if (!existingLiveCon) {
          store.setStates({
            connectionState: {
              type: 'error',
              message: 'Unable to find existing connection',
            },
          });
          return;
        }

        store.setExternalDataSource(existingLiveCon?.url);
        store.setStage('create-query');
        return;
      }

      // Creates an SQL connection string from credentials, or uses the one the user gave.
      const { username, password, host, port, database } = store.dbOptions;
      const connectionString =
        store.dbOptions.dbConnType === 'url'
          ? store.dbOptions.connectionString
          : `${store.connectionType}://${username}:${password}@${host}:${port}/${database}`;

      const externalDataId = await attemptConnection(
        {
          editorId: editor.id,
          url: connectionString,
          provider: store.connectionType,
        },
        computer
      );

      if (!externalDataId) {
        store.setStates({
          connectionState: {
            type: 'error',
            message:
              'Cannot connect to this database, check your connection details',
          },
        });
        return;
      }

      store.setExternalDataSource(externalDataId);
      const liveConId = await insertLiveConnection({
        computer,
        editor,
        source: store.connectionType as ImportElementSource,
        url: connectionString,
      });

      if (liveConId) {
        store.setStates({
          connectionState: {
            type: 'success',
            message: 'Connected successfully',
          },
        });
        store.setStage('create-query');
        store.setDbOptions({
          existingConn: { name: 'New connection', id: liveConId },
        });
      }
      return;
    }

    if (store.stage === 'create-query' && store.externalDataSource) {
      const queryState = await fetchQuery(
        store.externalDataSource,
        store.dbOptions.query
      );

      store.setStates({
        queryState,
      });

      // We don't want to create a live query if the query is wrong.
      if (queryState?.type !== 'success') return;

      store.setStage('map');

      insertLiveQueryBelow(
        editor,
        [0],
        computer.getAvailableIdentifier.bind(computer),
        store.dbOptions.existingConn.id,
        store.dbOptions.query
      );
    }
  }, [computer, editor, session.data?.user?.id, store, liveConnections]);

  const currentQuery = useMemo(
    () =>
      liveQueries.find(
        (liveCon) =>
          liveCon.connectionBlockId === store.dbOptions.existingConn.id
      ),
    [liveQueries, store]
  );

  return (
    <Dialog open={store.open} setOpen={store.changeOpen}>
      <WrapperIntegrationModalDialog
        onConnect={onConnectDb}
        isConnectShown={true}
        isConnectDisabled={false}
        title={connectionTitle}
        showTabs={store.stage !== 'pick-source'}
        //  tabStage={store.stage !== 'pick-source' ? store.stage : undefined}
        tabStage={store.stage}
        onTabClick={store.setStage}
        onAbort={store.abort}
        isQueryEmpty={!store.dbOptions.query}
      >
        {store.stage === 'pick-source' ? (
          <IntegrationModalDialog
            onSelectSource={(provider) => {
              if (provider) {
                store.setConnectionType(provider as ExternalProvider);
              } else {
                store.setConnectionType(undefined);
              }
              store.setStage('connect');
            }}
            dataSources={ProviderList}
          />
        ) : store.stage === 'connect' ? (
          <DatabaseConnectionScreen
            error={
              store.states.connectionState?.type === 'error'
                ? store.states.connectionState?.message
                : undefined
            }
            existingConnections={liveConnectionIDs}
            values={store.dbOptions}
            setValues={store.setDbOptions}
            provider={store.connectionType}
          />
        ) : ['create-query', 'execute-query'].includes(store.stage) ? (
          <DatabaseQuery
            connection={store.states.connectionState?.type}
            query={store.dbOptions.query}
            setQuery={(q) =>
              store.setDbOptions({
                query: q,
              })
            }
            message={store.states.queryState?.message}
            state={store.states.queryState?.type}
          />
        ) : store.stage === 'map' && currentQuery ? (
          <div css={liveResultWrapperStyles}>
            <LiveQueryCore
              element={currentQuery}
              deleted={false}
            ></LiveQueryCore>
          </div>
        ) : (
          <></>
        )}
      </WrapperIntegrationModalDialog>
    </Dialog>
  );
};
