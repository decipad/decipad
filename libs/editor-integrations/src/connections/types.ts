import type { ImportElementSource } from '@decipad/editor-types';
import { URLRunner } from '../runners';

export interface ConnectionProps {
  workspaceId: string;
  notebookId: string;

  type: ImportElementSource;

  runner: URLRunner;
  onRun: () => void;
}
