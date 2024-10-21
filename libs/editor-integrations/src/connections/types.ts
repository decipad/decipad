import type {
  ImportElementSource,
  IntegrationTypes,
} from '@decipad/editor-types';
import { ExternalDataSourceFragmentFragment } from '@decipad/graphql-client';
import { Dataset, TExecution } from '@decipad/interfaces';
import {
  ConcreteOptions,
  ImporterTypes,
  PartialOptions,
  Runner,
} from '../runners/runner';
import { TypeMap, TypeObject } from 'libs/editor-types/src/integrations';

export interface ConnectionProps<
  T extends ImporterTypes = ImporterTypes,
  O extends Record<string, any> = ConcreteOptions<T>
> {
  workspaceId: string;
  notebookId: string;

  connectionType: ImportElementSource;

  runner: Runner<T, O>;
  onRun: () => void;

  externalData?: ExternalDataSourceFragmentFragment;
  setExternalData: (_: ExternalDataSourceFragmentFragment | undefined) => void;

  type: 'create' | 'edit';
  stage: 'connect' | 'map';

  id: string;

  onChangeVarName: (varName: string) => void;
  varName: string;

  info: Array<TExecution>;
  onExecute: (_: Array<TExecution>) => void;

  onChangeColumnName: (originalColumnName: string, columnName: string) => void;

  columnTypes: TypeMap;
  setColumnTypes: (types: TypeMap) => void;

  setColumnType: (columnName: string, type: Partial<TypeObject>) => void;

  setOptions: (
    options: Partial<Pick<PartialOptions<T, O>, 'runner' | 'importer'>>
  ) => void;

  onToggleHideColumn: (columnName: string) => void;
}

export type IntegrationProps =
  | {
      type: 'create';
      workspaceId: string;
      integrationBlock?: undefined;
    }
  | {
      type: 'edit';
      integrationBlock: IntegrationTypes.IntegrationBlock;
      connectionType: ImportElementSource;
      workspaceId: string;
    };

export type UseConcreteIntegrationReturn = {
  onClose: () => void;
  stage: 'connect' | 'map';
  connectionProps: ConnectionProps;
  onContinue: () => void;
  onBack: () => void;
};
export type IntegrationExtra =
  | {
      type: 'notion';
      dbName: string;
    }
  | { type: 'gsheets'; spreadsheetName: string; sheetName: string }
  | { type: string };
export type ConcreteIntegrationProps<T extends ImporterTypes = ImporterTypes> =
  IntegrationProps & {
    onReset: () => void;

    extraOptions: Extract<IntegrationExtra, { type: T }>;

    connectionType: ImportElementSource;
    existingDataset: Dataset | undefined;
  };
