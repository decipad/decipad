import type { ImportElementSource } from '@decipad/editor-types';
import { GenericContainerRunner } from '../runners';
import { ExternalDataSourceFragmentFragment } from '@decipad/graphql-client';
import { Result } from '@decipad/remote-computer';

export interface ConnectionProps {
  workspaceId: string;
  notebookId: string;

  type: ImportElementSource;

  runner: GenericContainerRunner;
  onRun: () => void;

  setExternalData: (_: ExternalDataSourceFragmentFragment | undefined) => void;
  externalData: ExternalDataSourceFragmentFragment | undefined;
}

export type IntegrationState = {
  connectionType: ImportElementSource;
  externalData: ExternalDataSourceFragmentFragment | undefined;
  result: Result.Result | undefined;
  stage: 'connect' | 'map';
  varName: string;
};
