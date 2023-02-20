import { FC, Suspense } from 'react';
import { NotebookStateProvider } from '@decipad/notebook-state';
import { EditorUserInteractionsProvider } from '@decipad/react-contexts';
import { EditorAttachmentsHandler } from '@decipad/editor-attachments';
import { EditorPlaceholder } from '@decipad/ui';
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
        <Suspense fallback={<EditorPlaceholder />}>
          <NotebookLoader {...rest}></NotebookLoader>
        </Suspense>
      </EditorUserInteractionsProvider>
    </NotebookStateProvider>
  );
};
