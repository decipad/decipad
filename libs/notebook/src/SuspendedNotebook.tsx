import { FC } from 'react';
import { Editor } from '@decipad/editor';
import { DocSyncEditor } from '@decipad/docsync';
import { InitialSelection } from './InitialSelection';

interface SuspendedNotebookProps {
  notebookId: string;
  loaded: boolean;
  editor: {
    read: () => DocSyncEditor;
  };
  readOnly: boolean;
}

export const SuspendedNotebook: FC<SuspendedNotebookProps> = ({
  notebookId,
  loaded,
  editor,
  readOnly,
}) => {
  return (
    <Editor
      notebookId={notebookId}
      isSavedRemotely={editor.read().isSavedRemotely()}
      editor={editor.read()}
      readOnly={readOnly}
    >
      <InitialSelection
        loaded={loaded}
        editor={editor.read()}
        notebookId={notebookId}
      />
    </Editor>
  );
};
