import type {
  ImportElementSource,
  IntegrationTypes,
} from '@decipad/editor-types';
import { ExternalDataSourceFragmentFragment } from '@decipad/graphql-client';
import { TExecution } from '@decipad/interfaces';
import { Runner } from '../runners/runner';

export interface ConnectionProps {
  workspaceId: string;
  notebookId: string;

  connectionType: ImportElementSource;

  runner: Runner;
  onRun: () => void;

  externalData?: ExternalDataSourceFragmentFragment;
  setExternalData: (_: ExternalDataSourceFragmentFragment | undefined) => void;

  type: 'create' | 'edit';
  stage: 'connect' | 'map';

  id: string | undefined;

  onChangeVarName: (varName: string) => void;
  varName: string;

  info: Array<TExecution>;
  onExecute: (_: Array<TExecution>) => void;

  onChangeColumnName: (originalColumnName: string, columnName: string) => void;

  hiddenColumns: Array<string>;
  onToggleHideColumn: (columnName: string) => void;

  onContinue: () => void;
  onBack: () => void;
}

export type IntegrationProps =
  | {
    type: 'create';
    workspaceId: string;
    integrationBlock: undefined;
  }
  | {
    type: 'edit';
    integrationBlock: IntegrationTypes.IntegrationBlock;
    connectionType: ImportElementSource;
    workspaceId: string;
  };
