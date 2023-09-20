import { Computer } from '@decipad/computer';
import { DocSyncEditor } from '@decipad/docsync';
import { EditorController } from '@decipad/editor-types';

export interface NotebookConnectionParams {
  url: string;
  token: string;
}

export interface NotebookProps {
  notebookId: string;
  workspaceId?: string;
  notebookMetaLoaded: boolean;
  notebookTitle: string;
  onNotebookTitleChange: (newValue: string) => void;
  readOnly: boolean;
  secret?: string;
  connectionParams: NotebookConnectionParams | undefined;
  initialState?: string;
  onEditorController: (controller: EditorController) => void;
  onDocsync: (docsync: DocSyncEditor) => void;
  onComputer: (computer: Computer) => void;
  getAttachmentForm: (
    file: File
  ) => Promise<undefined | [URL, FormData, string]>;
  onAttached: (handle: string) => Promise<undefined | { url: URL }>;
}
