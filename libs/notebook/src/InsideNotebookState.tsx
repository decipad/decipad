import { Suspense } from 'react';
import { EditorPlaceholder } from '@decipad/ui';
import { NotebookProps } from './NotebokProps';
import { NotebookLoader } from './NotebookLoader';

type InsideNodebookStateProps = Omit<
  NotebookProps,
  'getAttachmentForm' | 'onAttached'
>;

export const InsideNotebookState = (props: InsideNodebookStateProps) => {
  return (
    <Suspense fallback={<EditorPlaceholder />}>
      <NotebookLoader {...props}></NotebookLoader>
    </Suspense>
  );
};
