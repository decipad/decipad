import type {
  ImportElementSource,
  IntegrationTypes,
} from '@decipad/editor-types';
import { GenericContainerRunner } from '../runners';
import { ExternalDataSourceFragmentFragment } from '@decipad/graphql-client';
import { Result } from '@decipad/remote-computer';
import { TExecution } from '@decipad/interfaces';

export interface ConnectionProps {
  workspaceId: string;
  notebookId: string;

  connectionType: ImportElementSource;

  runner: GenericContainerRunner;
  onRun: () => void;

  externalData: ExternalDataSourceFragmentFragment | undefined;
  setExternalData: (_: ExternalDataSourceFragmentFragment | undefined) => void;

  stage: 'connect' | 'map';

  varName: string;

  result: Result.Result | undefined;

  info: Array<TExecution>;
  onExecute: (_: Array<TExecution>) => void;

  // TODO: this probably shouldn't be here.
  onCreateColumnFormula: (columnName: string, expression: string) => void;
}

export type IntegrationProps =
  | {
      type: 'create';
      workspaceId: string;
    }
  | {
      type: 'edit';
      integrationBlock: IntegrationTypes.IntegrationBlock;
      connectionType: ImportElementSource;
      workspaceId: string;
    };
