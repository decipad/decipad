import { DocSyncEditor } from '@decipad/docsync';
import { EditorAttachmentsHandler } from '@decipad/editor-attachments';
import { EditorStats } from '@decipad/editor-stats';
import { MyEditor } from '@decipad/editor-types';
import { isFlagEnabled } from '@decipad/feature-flags';
import type { ExternalDataSourcesContextValue } from '@decipad/interfaces';
import { EditorPasteInteractionMenuProvider } from '@decipad/react-contexts';
import { FC } from 'react';
import { EditorUserInteractionsProvider } from '../../react-contexts/src/editor-user-interactions';
import { NotebookLogs } from './NotebookLogs';
import { NotebookLoader } from './NotebookLoader';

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
  onEditor: (editor: MyEditor) => void;
  onDocsync: (docsync: DocSyncEditor) => void;
  getAttachmentForm: (
    file: File
  ) => Promise<undefined | [URL, FormData, string]>;
  onAttached: (handle: string) => Promise<undefined | { url: URL }>;
  useExternalDataSources: (
    notebookId: string
  ) => ExternalDataSourcesContextValue;
}

export const Notebook: FC<NotebookProps> = (props) => {
  const { getAttachmentForm, onAttached, ...rest } = props;
  const { notebookId } = rest;

  return (
    <EditorUserInteractionsProvider>
      <EditorPasteInteractionMenuProvider>
        <EditorAttachmentsHandler
          notebookId={notebookId}
          getAttachmentForm={getAttachmentForm}
          onAttached={onAttached}
        />
        <NotebookLoader key={notebookId} {...rest} />
        {!props.readOnly && isFlagEnabled('SAVE_NOTEBOOK_LOGS') && (
          <NotebookLogs notebookId={notebookId} />
        )}
        {isFlagEnabled('COMPUTER_STATS') && <EditorStats />}
      </EditorPasteInteractionMenuProvider>
    </EditorUserInteractionsProvider>
  );
};
