import type { RemoteComputer } from '@decipad/remote-computer';
import type { DocSyncEditor } from '@decipad/docsync';

export interface NotebookConnectionParams {
  url: string;
  token: string;
}

export interface NotebookProps {
  notebookId: string;
  workspaceId?: string;
  notebookMetaLoaded: boolean;
  onNotebookTitleChange: (title: string) => void;
  onUpdateSuggestion: (params: { blockId: string; value: string }) => void;
  readOnly: boolean;
  secret?: string;
  connectionParams: NotebookConnectionParams | undefined;
  initialState?: string;
  onDocsync: (docsync: DocSyncEditor) => void;
  onComputer: (computer: RemoteComputer) => void;
  getAttachmentForm: (
    file: File
  ) => Promise<undefined | [URL, FormData, string]>;
  onAttached: (handle: string) => Promise<undefined | { url: URL }>;
}
