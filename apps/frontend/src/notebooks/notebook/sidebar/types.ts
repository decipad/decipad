import type { DocSyncEditor } from '@decipad/docsync';

export interface SidebarComponentProps {
  readonly notebookId: string;
  readonly workspaceId?: string;
  readonly docsync: DocSyncEditor | undefined;
}
