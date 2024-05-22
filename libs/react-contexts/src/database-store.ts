/* eslint-disable no-param-reassign */
import { create } from 'zustand';
import type { Result } from '@decipad/remote-computer';
import { codePlaceholder } from '@decipad/frontend-config';
import type { ImportElementSource } from '@decipad/editor-types';
import { type Prettify, generatedNames } from '@decipad/utils';
import { Subject } from 'rxjs';
import omit from 'lodash.omit';

const IntegrationSteps = ['pick-integration', 'connect', 'map'] as const;
export type Stage = typeof IntegrationSteps[number];

export function getConnectionDisplayLabel(
  integrationType: ImportElementSource | undefined
): string {
  switch (integrationType) {
    case 'notion':
      return 'Connection';
    default:
      return 'Code';
  }
}

export interface IntegrationStore {
  stage: Stage;

  connectionType: ImportElementSource | undefined;
  varName: string | undefined;
  rawResult: string | undefined;

  resultPreview: Result.Result | undefined;
  timeOfLastRun: string | null;

  columnsToHide: Set<string>;

  /** Method to move to the next stage (This changes depending on the type of integration) */
  next: () => void;
  /** Same as above, but to go back */
  back: () => void;

  /** Partially reset the store */
  abort: (keepOpen?: boolean) => void;

  // Used when the user has confirmed they want to create integration
  createIntegration: boolean;
  existingIntegration: string | undefined;

  Set: (
    state: Partial<
      Pick<
        IntegrationStore,
        | 'connectionType'
        | 'stage'
        | 'varName'
        | 'rawResult'
        | 'resultPreview'
        | 'createIntegration'
        | 'existingIntegration'
        | 'columnsToHide'
      >
    >
  ) => void;
}

export type EasyExternalDataProps = {
  editorId: string;
  url: string;
  provider: ImportElementSource;
};

/**
 * Returns the zustand store for the data integrations creation.
 *
 * The store handles connection options, errors and current stages of the modal.
 *
 * @stage -> Which part of the modal should you click? And what should the 'connect' button do.
 */
export const useConnectionStore = create<IntegrationStore>((set, get) => ({
  Set(state) {
    set(() => state);
  },

  timeOfLastRun: null,
  connectionType: undefined,
  stage: 'pick-integration',
  varName: generatedNames(),
  rawResult: undefined,
  resultPreview: undefined,
  resultTypeMapping: [],
  columnsToHide: new Set(),

  next() {
    const { stage } = get();

    const index = IntegrationSteps.indexOf(stage);
    if (index === -1) {
      throw new Error(
        `Could not find the current stage in IntegrationSteps: ${stage}`
      );
    }

    if (index === IntegrationSteps.length - 1) {
      // User clicked continue on last page, create integration.
      set({ createIntegration: true });
    } else {
      set({ stage: IntegrationSteps[index + 1] });
    }
  },

  back() {
    const { stage, abort } = get();

    const index = IntegrationSteps.indexOf(stage);
    if (index === -1) {
      throw new Error(
        `Could not find the current stage in IntegrationSteps: ${stage}`
      );
    }

    if (index === 0) {
      abort(false);
    } else {
      set({ stage: IntegrationSteps[index - 1] });
    }
  },

  abort: () => {
    set({
      stage: 'pick-integration',
      connectionType: undefined,
      createIntegration: false,
      varName: generatedNames(),
      resultPreview: undefined,
      existingIntegration: undefined,
      columnsToHide: new Set(),
    });

    // Reset dependent stores.
    useCodeConnectionStore.getState().reset();
    useSQLConnectionStore.getState().reset();
    useNotionConnectionStore.getState().Reset();
  },

  createIntegration: false,
  existingIntegration: undefined,
}));

// ------ CODE ------

interface CodeConnectionStore {
  code: string;
  setCode: (newCode: string) => void;

  reset: () => void;
  onReset: Subject<undefined>;

  showAi: boolean;
  toggleShowAi: (b?: boolean) => void;
}

export const useCodeConnectionStore = create<CodeConnectionStore>((set) => ({
  code: codePlaceholder(),
  setCode: (v) => set(() => ({ code: v })),

  onReset: new Subject<undefined>(),
  reset: () =>
    set(() => ({
      code: codePlaceholder(),
    })),

  showAi: false,
  toggleShowAi: (b) =>
    set(({ showAi }) => ({ showAi: b === undefined ? !showAi : b })),
}));

// ------ SQL ------

interface SQLConnectionStore {
  ExternalDataId: string | undefined;
  ExternalDataName: string | undefined;
  Query: string;

  reset: () => void;
  Set: (NewState: Partial<SQLConnectionStore>) => void;
}

export const useSQLConnectionStore = create<SQLConnectionStore>((set) => ({
  /* SQL Specific Fields */
  ExternalDataId: undefined,
  ExternalDataName: undefined,
  Query: '',

  reset() {
    set(() => ({
      Query: '',
      ExternalDataId: undefined,
      ExternalDataName: undefined,
    }));
  },

  Set(NewState) {
    set(() => NewState);
  },
}));

// ------ NOTION ------

interface NotionConnectionStore {
  NotionDatabaseUrl: string | undefined;
  AvailableDatabases: Array<{ id: string; name: string }>;

  ExternalDataId: string | undefined;
  ExternalDataName: string | undefined;

  DatabaseId: string | undefined;
  DatabaseName: string | undefined;

  lastFetchedDatabasesFor: string | undefined;

  Reset: () => void;
  Set: (NewState: Partial<NotionConnectionStore>) => void;
}

export const useNotionConnectionStore = create<NotionConnectionStore>(
  (set) => ({
    ExternalDataId: undefined,
    ExternalDataName: undefined,

    DatabaseId: undefined,
    DatabaseName: undefined,

    lastFetchedDatabasesFor: undefined,

    NotionDatabaseUrl: undefined,
    Reset() {
      set(() => ({
        NotionDatabaseUrl: undefined,
        ExternalDataId: undefined,
        ExternalDataName: undefined,
        DatabaseId: undefined,
        DatabaseName: undefined,
      }));
    },

    AvailableDatabases: [],

    Set(NewState) {
      set(() => NewState);
    },
  })
);

interface GSheetConnectionStore {
  ExternalDataId: string | undefined;
  ExternalDataName: string | undefined;

  SpreadsheetURL: string | undefined;
  OriginalUrl: string | undefined;

  SelectedSheetName: string | undefined;
  SpreeadsheetSubsheets: Array<{ id: number; name: string }>;
  SelectedSubsheet: { id: number; name: string } | undefined;

  Stringify: () => string;

  Set: (
    NewState: Prettify<Omit<Partial<GSheetConnectionStore>, 'Set'>>
  ) => void;
}

export const useGSheetConnectionStore = create<GSheetConnectionStore>(
  (set, get) => ({
    ExternalDataId: undefined,
    ExternalDataName: undefined,
    ExternalDataLinkId: undefined,
    ExternalDataLink: undefined,

    SelectedSheetName: undefined,
    OriginalUrl: undefined,
    SpreadsheetURL: undefined,

    SpreeadsheetSubsheets: [],
    SelectedSubsheet: undefined,

    Stringify() {
      const state = omit(get(), 'Set', 'Stringify');
      return Buffer.from(JSON.stringify(state)).toString('base64');
    },

    Set(NewState) {
      set(() => NewState);
    },
  })
);
