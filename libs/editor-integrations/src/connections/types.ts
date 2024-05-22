import type { ImportElementSource } from '@decipad/editor-types';
import { GenericContainerRunner } from '../runners';

export interface ConnectionProps {
  workspaceId: string;
  notebookId: string;

  type: ImportElementSource;

  runner: GenericContainerRunner;
  onRun: () => void;
}
