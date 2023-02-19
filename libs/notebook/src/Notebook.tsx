import { FC } from 'react';
import { NotebookStateProvider } from '@decipad/notebook-state';
import { EditorUserInteractionsProvider } from '@decipad/react-contexts';
import { EditorAttachmentsHandler } from '@decipad/editor-attachments';
import type { NotebookProps } from './NotebokProps';
import { NotebookLoader } from './NotebookLoader';

export const Notebook: FC<NotebookProps> = ({
  getAttachmentForm,
  onAttached,
  ...rest
}) => {
  return (
    <NotebookStateProvider key={rest.notebookId}>
      <EditorUserInteractionsProvider>
        <EditorAttachmentsHandler
          getAttachmentForm={getAttachmentForm}
          onAttached={onAttached}
        />
        <NotebookLoader {...rest}></NotebookLoader>
      </EditorUserInteractionsProvider>
    </NotebookStateProvider>
  );
};
