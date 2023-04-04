import { FC, useCallback } from 'react';
import { create } from 'zustand';
import * as Dialog from '@radix-ui/react-dialog';
import {
  DatabaseConnection,
  DbParams,
  IntegrationModalDialog,
  WrapperIntegrationModalDialog,
} from '@decipad/ui';

type ConnectionTypes = 'sql' | 'api' | 'file';
type Stage = 'connect' | 'create-query' | 'map';

interface CreateDataStore {
  open: boolean;
  changeOpen: (v: boolean) => void;

  connectionType?: ConnectionTypes;
  setConnectionType: (v: ConnectionTypes) => void;
  dbParams: DbParams;
  setDbParams: (v: Partial<DbParams>) => void;

  stage: Stage;
  setStage: (v: Stage) => void;
}

export const useOpenCreateData = create<CreateDataStore>((set, get) => ({
  open: false,
  changeOpen: (v) => set(() => ({ open: v })),

  connectionType: undefined,
  setConnectionType: (v) => set(() => ({ connectionType: v })),
  dbParams: {
    connectionString: '',
  },
  setDbParams: (v) =>
    set(() => ({
      dbParams: {
        ...get().dbParams,
        ...v,
      },
    })),

  stage: 'connect',
  setStage: (v) => set(() => ({ stage: v })),
}));

export const AddConnection: FC = () => {
  const store = useOpenCreateData();

  // TODO
  const onConnectDb = useCallback(() => {}, []);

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
          >
            {store.stage === 'connect' ? (
              <IntegrationModalDialog
                onSelectSource={() => {
                  // TODO: Let child component defined what connection type they are.
                  store.setConnectionType('sql');
                  store.setStage('create-query');
                }}
              />
            ) : store.stage === 'create-query' ? (
              <DatabaseConnection
                values={store.dbParams}
                setValues={store.setDbParams}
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
