import { FC } from 'react';
import {
  EditorPasteInteractionMenuProvider,
  EditorUserInteractionsProvider,
} from '@decipad/react-contexts';
import { EditorAttachmentsHandler } from '@decipad/editor-attachments';
import { isFlagEnabled } from '@decipad/feature-flags';
import { EditorStats } from '@decipad/editor-stats';
import { useCanUseDom } from '@decipad/react-utils';
import { NotebookLoader } from './NotebookLoader';
import { NotebookLogs } from './NotebookLogs';
import type { NotebookProps } from './types';

export const Notebook: FC<NotebookProps> = ({
  getAttachmentForm,
  onAttached,
  ...rest
}) => {
  const { notebookId } = rest;
  const canUseDom = useCanUseDom();

  return (
    <EditorUserInteractionsProvider>
      <EditorPasteInteractionMenuProvider>
        <EditorAttachmentsHandler
          notebookId={rest.notebookId}
          getAttachmentForm={getAttachmentForm}
          onAttached={onAttached}
        />
        <NotebookLoader key={notebookId} {...rest} />
        {!rest.readOnly && isFlagEnabled('SAVE_NOTEBOOK_LOGS') && (
          <NotebookLogs notebookId={notebookId} />
        )}
        {isFlagEnabled('COMPUTER_STATS') && canUseDom && <EditorStats />}
      </EditorPasteInteractionMenuProvider>
    </EditorUserInteractionsProvider>
  );
};
export { NotebookProps };
