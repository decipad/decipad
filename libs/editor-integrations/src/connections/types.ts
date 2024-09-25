import type {
  ImportElementSource,
  IntegrationTypes,
} from '@decipad/editor-types';
import { GenericContainerRunner } from '../runners';
import { ExternalDataSourceFragmentFragment } from '@decipad/graphql-client';
import { Result } from '@decipad/remote-computer';

//
// TODO: consolidate these interfaces.
//

export interface ConnectionProps {
  workspaceId: string;
  notebookId: string;

  type: ImportElementSource;

  runner: GenericContainerRunner;
  onRun: () => void;

  externalData: ExternalDataSourceFragmentFragment | undefined;
  setExternalData: (_: ExternalDataSourceFragmentFragment | undefined) => void;

  stage: 'connect' | 'map';
}

export type IntegrationState = {
  connectionType: ImportElementSource;
  externalData: ExternalDataSourceFragmentFragment | undefined;
  result: Result.Result | undefined;
  stage: 'connect' | 'map';
  varName: string;
};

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
