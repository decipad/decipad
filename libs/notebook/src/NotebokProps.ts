import { DocSyncEditor } from '@decipad/docsync';
import { MyEditor } from '@decipad/editor-types';

export interface NotebookConnectionParams {
  url: string;
  token: string;
}

export interface NotebookProps {
  notebookId: string;
  notebookMetaLoaded: boolean;
  notebookTitle: string;
  onNotebookTitleChange: (newValue: string) => void;
  readOnly: boolean;
  secret?: string;
  connectionParams: NotebookConnectionParams | undefined;
  initialState?: string;
  onEditor: (editor: MyEditor) => void;
  onDocsync: (docsync: DocSyncEditor) => void;
  getAttachmentForm: (file: File) => Promise<[URL, FormData, string]>;
  onAttached: (handle: string) => Promise<{ url: URL }>;
}
