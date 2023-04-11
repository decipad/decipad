import { ExternalProvider } from '@decipad/graphql-client';
import { DbOptions } from '@decipad/ui';
import { create } from 'zustand';

type Stage = 'pick-source' | 'connect' | 'create-query' | 'map';
type States = {
  connectionState: { type: 'success' | 'error'; message: string } | undefined;
  queryState: { type: 'success' | 'error'; message: string } | undefined;
};

interface CreateDataStore {
  open: boolean;
  changeOpen: (v: boolean) => void;

  connectionType?: ExternalProvider;
  setConnectionType: (v: ExternalProvider) => void;

  dbOptions: DbOptions;
  setDbOptions: (v: Partial<DbOptions>) => void;

  states: States;
  setStates: (v: Partial<States>) => void;

  externalDataSource?: string;
  setExternalDataSource: (v: string | undefined) => void;

  stage: Stage;
  setStage: (v: Stage) => void;
}

/**
 * Returns the zustand store for the data integrations creation.
 *
 * The store handles connection options, errors and current stages of the modal.
 *
 * @dbOptions -> Handles everything database related, except errors.
 * @states -> Is the connection ok? is the query ok? each one is undefined
 * if it hasn't been attempted yet.
 *
 * @stage -> Which part of the modal should you click? And what should the 'connect' button do.
 */
export const useConnectionStore = create<CreateDataStore>((set, get) => ({
  open: false,
  changeOpen: (v) => set(() => ({ open: v })),

  connectionType: undefined,
  setConnectionType: (v) => set(() => ({ connectionType: v })),

  dbOptions: {
    query: '',
    connectionString: '',
    existingConn: {
      name: '',
      id: '',
    },
  },
  setDbOptions: (v) =>
    set(() => ({
      dbOptions: {
        ...get().dbOptions,
        ...v,
      },
    })),

  states: {
    connectionState: undefined,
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
