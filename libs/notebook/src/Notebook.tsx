import type { DocSyncEditor } from '@decipad/docsync';
import type { MyEditor } from '@decipad/editor-types';
import { NotebookStateProvider } from '@decipad/notebook-state';
import { EditorUserInteractionsProvider } from '@decipad/react-contexts';
import { EditorAttachmentsHandler } from '@decipad/editor-attachments';
import { FC } from 'react';
import {} from '../../react-contexts/src/editor-user-interactions';
import { InsideNotebookState } from './InsideNotebookState';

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

export const Notebook: FC<NotebookProps> = (props) => {
  const { getAttachmentForm, onAttached, ...rest } = props;
  return (
    <NotebookStateProvider>
      <EditorUserInteractionsProvider>
        <EditorAttachmentsHandler
          getAttachmentForm={getAttachmentForm}
          onAttached={onAttached}
        />
        <InsideNotebookState {...rest} />
      </EditorUserInteractionsProvider>
    </NotebookStateProvider>
  );
};
