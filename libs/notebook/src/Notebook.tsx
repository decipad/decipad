import { FC } from 'react';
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
    <EditorUserInteractionsProvider>
      <EditorAttachmentsHandler
        notebookId={rest.notebookId}
        getAttachmentForm={getAttachmentForm}
        onAttached={onAttached}
      />
      <NotebookLoader key={rest.notebookId} {...rest}></NotebookLoader>
    </EditorUserInteractionsProvider>
  );
};
