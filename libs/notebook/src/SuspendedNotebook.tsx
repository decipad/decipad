import { FC } from 'react';
import { Editor } from '@decipad/editor';
import type { DocSyncEditor } from '@decipad/docsync';
import { InitialSelection } from './InitialSelection';
import { useSuspenseWhileNotLoaded } from './useSuspenseWhileNotLoaded';

interface SuspendedNotebookProps {
  notebookId: string;
  loaded: boolean;
  loadedPromise: Promise<void>;
  editor?: DocSyncEditor;
  readOnly: boolean;
}

export const SuspendedNotebook: FC<SuspendedNotebookProps> = ({
  loaded,
  loadedPromise,
  notebookId,
  editor,
  readOnly,
}) => {
  useSuspenseWhileNotLoaded({
    loaded,
    loadedPromise,
  });
  return (
    <Editor
      notebookId={notebookId}
      isSavedRemotely={editor?.isSavedRemotely()}
      editor={editor}
      readOnly={readOnly}
    >
      <InitialSelection loaded={loaded} editor={editor} />
    </Editor>
  );
};
