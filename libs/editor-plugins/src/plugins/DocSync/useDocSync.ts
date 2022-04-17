import { DocSyncEditor, createDocSyncEditor } from '@decipad/docsync';
import { TEditor } from '@udecode/plate';
import { useMemo } from 'react';

export type { DocSyncEditor };

interface UseDocSyncProps {
  notebookId: string;
  editor: TEditor;
  authSecret?: string | undefined;
  ws?: boolean;
  onError?: (event: Error | Event) => void;
}

export const useDocSync = ({
  notebookId,
  editor,
  authSecret,
  ws = true,
  onError,
}: UseDocSyncProps): DocSyncEditor => {
  const docSync = useMemo<DocSyncEditor>(
    () =>
      createDocSyncEditor(editor, notebookId, {
        authSecret,
        ws,
        onError,
      }),
    [editor, notebookId, authSecret, ws, onError]
  );
  return docSync;
};
