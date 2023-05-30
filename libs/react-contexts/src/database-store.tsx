import { cloneDeep } from 'lodash';
import { create } from 'zustand';
import { codePlaceholder } from '@decipad/config';
import { ImportElementSource } from '@decipad/editor-types';
import { Result } from '@decipad/computer';
import {
  FC,
  ReactNode,
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from 'react';
import { noop } from '@decipad/utils';

export type Stage =
  | 'pick-integration'
  | 'connect' // Actually connect to your source.
  | 'create-query' // Mostly for databases, but you might need to specify a query seperate from connection.
  | 'map' // Map your data into the deci notebook.
  | 'settings';

type States = {
  connectionState: { type: 'success' | 'error'; message: string } | undefined;
  queryState: { type: 'success' | 'error'; message: string } | undefined;
};

export type DbOptions = {
  connectionString: string;

  // Credential connection
  host: string;
  username: string;
  password: string;
  database: string;
  port: string;

  existingConn: {
    name: string;
    id: string;
  };

  dbConnType?: 'url' | 'credentials' | 'existing-conn';

  query: string;
  showQueryResults?: boolean;
};

const IntegrationSteps: Record<ImportElementSource, Array<Stage>> = {
  codeconnection: ['connect', 'map'],
  decipad: [],
  gsheets: [],
  csv: [],
  json: [],
  arrow: [],
  sqlite: [],
  postgresql: [],
  mysql: [],
  oracledb: [],
  cockroachdb: [],
  redshift: [],
  mssql: [],
  mariadb: [],
};

export interface IntegrationStore {
  open: boolean;
  changeOpen: (v: boolean) => void;

  connectionType?: ImportElementSource;
  setConnectionType: (v: ImportElementSource | undefined) => void;

  dbOptions: DbOptions;
  setDbOptions: (v: Partial<DbOptions>) => void;

  /** Deals with error states and success states, and messages for both */
  states: States;
  setStates: (v: Partial<States>) => void;

  /** Reference to the backend proxy url, through which we query external data */
  externalDataSource?: string;
  setExternalDataSource: (v: string | undefined) => void;

  stage: Stage;
  setStage: (v: Stage) => void;

  varName: string | undefined;
  setVarName: (v: string) => void;

  resultPreview?: Result.Result;
  setResultPreview: (v: Result.Result) => void;

  /** Often, integrations will want to disable the continue button for some validation */
  isNextAllowed: boolean;
  enableNext: () => void;
  disableNext: () => void;

  /** Method to move to the next stage (This changes depending on the type of integration) */
  next: () => void;
  /** Same as above, but to go back */
  back: () => void;
  // Helpers
  hasNext: () => boolean;
  hasBack: () => boolean;

  /** Partially reset the store */
  abort: () => void;

  // Used when the user has confirmed they want to create integration
  createIntegration: boolean;
}

export type EasyExternalDataProps = {
  editorId: string;
  url: string;
  provider: ImportElementSource;
};

const initialDbOptions: IntegrationStore['dbOptions'] = {
  query: '',
  connectionString: '',
  host: '',
  username: '',
  password: '',
  database: '',
  port: '',
  existingConn: {
    name: '',
    id: '',
  },
};

const initialStates: IntegrationStore['states'] = {
  connectionState: undefined,
  queryState: undefined,
};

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
export const useConnectionStore = create<IntegrationStore>((set, get) => ({
  open: false,
  changeOpen: (v) => set(() => ({ open: v })),

  connectionType: undefined,
  setConnectionType: (v) => set(() => ({ connectionType: v })),

  dbOptions: initialDbOptions,
  setDbOptions: (v) =>
    set(() => ({
      dbOptions: {
        ...get().dbOptions,
        ...v,
      },
    })),

  states: initialStates,
  setStates: (v) =>
    set(() => ({
      states: {
        ...get().states,
        ...v,
      },
    })),

  setExternalDataSource: (v) => set(() => ({ externalDataSource: v })),

  stage: 'pick-integration',
  setStage: (v) => set(() => ({ stage: v })),

  varName: 'DefaultName',
  setVarName: (v) => set(() => ({ varName: v })),

  resultPreview: undefined,
  setResultPreview: (v) => set(() => ({ resultPreview: v })),

  isNextAllowed: true,
  enableNext: () => set(() => ({ isNextAllowed: true })),
  disableNext: () => set(() => ({ isNextAllowed: false })),

  hasBack() {
    const { stage, connectionType } = get();
    if (!connectionType) return false;

    return IntegrationSteps[connectionType].indexOf(stage) > 0;
  },

  hasNext() {
    const { stage, connectionType } = get();
    if (!connectionType) return false;

    return (
      IntegrationSteps[connectionType].indexOf(stage) <
      IntegrationSteps[connectionType].length - 1
    );
  },

  next() {
    if (get().hasNext()) {
      set((state) => ({
        stage: state.connectionType
          ? IntegrationSteps[state.connectionType][
              IntegrationSteps[state.connectionType].indexOf(state.stage) + 1
            ]
          : state.stage,
      }));
    } else {
      // User clicked continue on last page, create integration.
      set(() => ({ createIntegration: true }));
    }
  },

  back() {
    if (get().hasBack()) {
      set((state) => ({
        stage: state.connectionType
          ? IntegrationSteps[state.connectionType][
              IntegrationSteps[state.connectionType].indexOf(state.stage) - 1
            ]
          : state.stage,
      }));
    }
  },

  abort: () =>
    set(() => ({
      stage: undefined,
      states: cloneDeep(initialStates),
      dbOptions: cloneDeep(initialDbOptions),
      open: false,
      connectionType: undefined,
      createIntegration: false,
    })),

  createIntegration: false,
}));

interface CodeConnectionStore {
  code: string;
  setCode: (newCode: string) => void;
  // Latest message from worker.
  latestResult: string;
  setLatestResult: (newResult: string) => void;
}

export const useGlobalCodeConnectionStore = create<CodeConnectionStore>(
  (set) => ({
    code: codePlaceholder(),
    setCode: (v) => set(() => ({ code: v })),

    latestResult: '',
    setLatestResult: (v) => set(() => ({ latestResult: v })),
  })
);

export const CodeConnectionContext = createContext<
  CodeConnectionStore | undefined
>(undefined);

export const CodeConnectionContextProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [code, setCode] = useState(codePlaceholder());
  const [latestResult, setLatestResult] = useState('');

  const contextValue = useMemo<CodeConnectionStore>(
    () => ({
      code,
      latestResult,
      setCode,
      setLatestResult,
    }),
    [code, latestResult, setCode, setLatestResult]
  );

  return (
    <CodeConnectionContext.Provider value={contextValue}>
      {children}
    </CodeConnectionContext.Provider>
  );
};

export const useCodeConnectionStore = (): CodeConnectionStore => {
  const store = useContext(CodeConnectionContext);
  const globalStore = useGlobalCodeConnectionStore();

  if (store) {
    return store;
  }
  return globalStore;
};
