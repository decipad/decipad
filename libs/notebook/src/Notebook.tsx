import { NotebookStateProvider } from '@decipad/notebook-state';
import { EditorUserInteractionsProvider } from '@decipad/react-contexts';
import { EditorAttachmentsHandler } from '@decipad/editor-attachments';
import { FC } from 'react';
import {} from '../../react-contexts/src/editor-user-interactions';
import { InsideNotebookState } from './InsideNotebookState';
import { NotebookProps } from './NotebokProps';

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
