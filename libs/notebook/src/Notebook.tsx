import { FC } from 'react';
import {
  EditorPasteInteractionMenuProvider,
  EditorUserInteractionsProvider,
} from '@decipad/react-contexts';
import { EditorAttachmentsHandler } from '@decipad/editor-attachments';
import { isFlagEnabled } from '@decipad/feature-flags';
import { EditorStats } from '@decipad/editor-stats';
import type { NotebookProps } from './NotebokProps';
import { NotebookLoader } from './NotebookLoader';
import { NotebookLogs } from './NotebookLogs';

export const Notebook: FC<NotebookProps> = ({
  getAttachmentForm,
  onAttached,
  ...rest
}) => {
  const { notebookId } = rest;
  return (
    <EditorUserInteractionsProvider>
      <EditorPasteInteractionMenuProvider>
        <EditorAttachmentsHandler
          notebookId={rest.notebookId}
          getAttachmentForm={getAttachmentForm}
          onAttached={onAttached}
        />
        <NotebookLoader key={notebookId} {...rest}></NotebookLoader>
        {!rest.readOnly && isFlagEnabled('SAVE_NOTEBOOK_LOGS') && (
          <NotebookLogs notebookId={notebookId} />
        )}
        {isFlagEnabled('COMPUTER_STATS') && <EditorStats />}
      </EditorPasteInteractionMenuProvider>
    </EditorUserInteractionsProvider>
  );
};
