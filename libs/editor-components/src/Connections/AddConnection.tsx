import { FC, useCallback } from 'react';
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
import { useTEditorRef } from '@decipad/editor-types';
import { useComputer } from '@decipad/react-contexts';
import { useSession } from 'next-auth/react';
import { insertLiveConnection } from '../InteractiveParagraph';
import { insertLiveQueryBelow } from '../utils';

type ConnectionTypes = 'sql' | 'api' | 'file';
type Stage = 'pick-source' | 'connect' | 'create-query' | 'map';

interface CreateDataStore {
  open: boolean;
  changeOpen: (v: boolean) => void;

  connectionType?: ConnectionTypes;
  setConnectionType: (v: ConnectionTypes) => void;
  dbParams: DbParams;
  setDbParams: (v: Partial<DbParams>) => void;
  dbQuery: string;
  setDbQuery: (v: string) => void;

  stage: Stage;
  setStage: (v: Stage) => void;

  liveBlockId: string | undefined;
  setLiveBlockId: (v: string) => void;
}

export const createConnectionStore = create<CreateDataStore>((set, get) => ({
  open: false,
  changeOpen: (v) => set(() => ({ open: v })),

  connectionType: undefined,
  setConnectionType: (v) => set(() => ({ connectionType: v })),
  dbParams: {
    connectionString: '',
    existingConn: '',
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

  stage: 'pick-source',
  setStage: (v) => set(() => ({ stage: v })),

  liveBlockId: undefined,
  setLiveBlockId: (v) => set(() => ({ liveBlockId: v })),
}));

export const AddConnection: FC = () => {
  const store = createConnectionStore();

  const editor = useTEditorRef();
  const computer = useComputer();
  const session = useSession();

  const onConnectDb = useCallback(async () => {
    if (!session.data?.user?.id) return;

    if (
      store.stage === 'connect' &&
      store.dbParams.dbConnType &&
      store.dbParams.dbConnType === 'url'
    ) {
      const liveConId = await insertLiveConnection({
        computer,
        editor,
        source: 'mysql',
        url: store.dbParams.connectionString,
      });
      store.setStage('create-query');
      if (liveConId) {
        store.setLiveBlockId(liveConId);
      }
      return;
    }

    insertLiveQueryBelow(
      editor,
      [0],
      computer.getAvailableIdentifier.bind(computer),
      store.liveBlockId,
      store.dbQuery
    );
  }, [computer, editor, session.data?.user?.id, store]);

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
                existingConnections={[]}
                values={store.dbParams}
                setValues={store.setDbParams}
              />
            ) : store.stage === 'create-query' ? (
              <DatabaseQuery
                query={store.dbQuery}
                setQuery={store.setDbQuery}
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
