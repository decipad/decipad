import { FC, useCallback, useMemo } from 'react';
import { create } from 'zustand';

// eslint-disable-next-line import/no-extraneous-dependencies
import * as Dialog from '@radix-ui/react-dialog';
import {
  DatabaseConnectionScreen,
  DatabaseQuery,
  DbParams,
  IntegrationModalDialog,
  WrapperIntegrationModalDialog,
} from '@decipad/ui';
import { ELEMENT_LIVE_CONNECTION, useTEditorRef } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { getNodeString } from '@udecode/plate';
import { tryImport } from '@decipad/import';
import { ExternalProvider } from '@decipad/graphql-client';
import { useSession } from 'next-auth/react';
import { useEditorElements } from '../hooks/useEditorElements';
import { insertExternalData } from '../utils/insertExternalData';
import { insertLiveConnection } from '../InteractiveParagraph';
import { insertLiveQueryBelow } from '../utils';

// Copied from 'editor-plugins' -> Refactor this out.
export const errorFromFetchResult = async (resp: Response): Promise<Error> => {
  const respText = await resp.text();
  try {
    const respJson = JSON.parse(respText);
    if ('message' in respJson) {
      return new Error(respJson.message);
    }
  } catch (err) {
    // do nothing
  }
  throw new Error(respText);
};

type ConnectionTypes = 'sql' | 'api' | 'file';
type Stage = 'pick-source' | 'connect' | 'create-query' | 'map';
type States = {
  queryState: { type: 'success' | 'error'; message: string } | undefined;
};

interface CreateDataStore {
  open: boolean;
  changeOpen: (v: boolean) => void;

  connectionType?: ConnectionTypes;
  setConnectionType: (v: ConnectionTypes) => void;

  dbParams: DbParams;
  setDbParams: (v: Partial<DbParams>) => void;

  dbQuery: string;
  setDbQuery: (v: string) => void;

  dbError?: string;
  setDbError: (v: string | undefined) => void;

  states: States;
  setStates: (v: Partial<States>) => void;

  externalDataSource?: string;
  setExternalDataSource: (v: string | undefined) => void;

  stage: Stage;
  setStage: (v: Stage) => void;
}

export const createConnectionStore = create<CreateDataStore>((set, get) => ({
  open: false,
  changeOpen: (v) => set(() => ({ open: v })),

  connectionType: undefined,
  setConnectionType: (v) => set(() => ({ connectionType: v })),
  setDbError: (v) =>
    set(() => ({
      dbError: v,
    })),
  dbParams: {
    connectionString: '',
    existingConn: {
      name: '',
      id: '',
    },
  },
  setDbParams: (v) =>
    set(() => ({
      dbParams: {
        ...get().dbParams,
        ...v,
      },
    })),
  dbQuery: '',
  setDbQuery: (v) => set(() => ({ dbQuery: v })),

  states: {
    queryState: undefined,
  },
  setStates: (v) =>
    set(() => ({
      states: {
        ...get().states,
        ...v,
      },
    })),

  setExternalDataSource: (v) => set(() => ({ externalDataSource: v })),

  stage: 'pick-source',
  setStage: (v) => set(() => ({ stage: v })),
}));

export const AddConnection: FC = () => {
  const store = createConnectionStore();

  const editor = useTEditorRef();
  const computer = useComputer();
  const session = useSession();

  const liveConnections = useEditorElements(ELEMENT_LIVE_CONNECTION);

  const liveConnectionIDs: Array<[string, string]> = useMemo(
    () => liveConnections.map((v) => [v.id, getNodeString(v.children[0])]),
    [liveConnections]
  );

  const onConnectDb = useCallback(async () => {
    if (!session.data?.user?.id) return;

    if (store.stage === 'connect') {
      if (store.dbParams.dbConnType === 'url') {
        const newExternalData = await insertExternalData({
          name: `data-source/${editor.id}/${'mysql'}/${
            store.dbParams.connectionString
          }`,
          padId: editor.id,
          externalId: store.dbParams.connectionString,
          provider: 'mysql' as ExternalProvider,
        });

        store.setExternalDataSource(newExternalData.dataUrl || undefined);

        const importedResult = await tryImport({
          computer,
          url: new URL(newExternalData.dataUrl ?? ''),
          provider: 'mysql',
        }).catch(() => {
          store.setDbError(
            'There has been an error connecting to the database'
          );
        });

        // We could not connect to the database.
        if (!importedResult) return;

        const liveConId = await insertLiveConnection({
          computer,
          editor,
          source: 'mysql',
          url: store.dbParams.connectionString,
        });

        if (liveConId) {
          store.setDbError(undefined);
          store.setStage('create-query');
          store.setDbParams({
            existingConn: { name: 'New connection', id: liveConId },
          });
        }
        return;
      }
      if (store.dbParams.dbConnType === 'existing-conn') {
        const existingLiveCon = liveConnections.find(
          (l) => l.id === store.dbParams.existingConn.id
        );

        if (!existingLiveCon) {
          // TODO: Error state here.
          return;
        }

        store.setExternalDataSource(existingLiveCon?.url);
        store.setStage('create-query');
      }
    }

    if (store.stage === 'create-query') {
      const queryRes = await fetch(store.externalDataSource || '', {
        body: store.dbQuery,
        method: 'POST',
      });

      // If the query is no good;
      if (!queryRes.ok) {
        const err = await errorFromFetchResult(queryRes);
        store.setStates({
          queryState: {
            type: 'error',
            message: err.message,
          },
        });
        return;
      }

      store.setStates({
        queryState: {
          type: 'success',
          message: 'Query all good',
        },
      });

      insertLiveQueryBelow(
        editor,
        [0],
        computer.getAvailableIdentifier.bind(computer),
        store.dbParams.existingConn.id,
        store.dbQuery
      );
    }
  }, [computer, editor, session.data?.user?.id, store, liveConnections]);

  return (
    <Dialog.Root open={store.open} onOpenChange={store.changeOpen}>
      <Dialog.Portal>
        <Dialog.Overlay
          css={{
            backgroundColor: 'rgba(22, 31, 44, 0.16);',
            position: 'fixed',
            inset: 0,
            animation: 'overlayShow 150ms cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        />
        <Dialog.Content
          css={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 9999,

            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <WrapperIntegrationModalDialog
            onConnect={onConnectDb}
            isConnectShown={true}
            isConnectDisabled={false}
            title="Import Data"
            showTabs={store.stage !== 'pick-source'}
            tabStage={store.stage !== 'pick-source' ? store.stage : undefined}
            onTabClick={store.setStage}
          >
            {store.stage === 'pick-source' ? (
              <IntegrationModalDialog
                onSelectSource={() => {
                  // TODO: Let child component defined what connection type they are.
                  store.setConnectionType('sql');
                  store.setStage('connect');
                }}
              />
            ) : store.stage === 'connect' ? (
              <DatabaseConnectionScreen
                error={store.dbError}
                existingConnections={liveConnectionIDs}
                values={store.dbParams}
                setValues={store.setDbParams}
              />
            ) : store.stage === 'create-query' ? (
              <DatabaseQuery
                query={store.dbQuery}
                setQuery={store.setDbQuery}
                errorMessage={store.states.queryState?.message}
                state={store.states.queryState?.type}
              />
            ) : (
              <></>
            )}
          </WrapperIntegrationModalDialog>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
