import { DocSyncEditor, createDocSyncEditor } from '@decipad/docsync';
import { TEditor } from '@udecode/plate';
import { useEffect, useState } from 'react';

export type { DocSyncEditor };

interface UseDocSyncProps {
  notebookId: string;
  editor?: TEditor;
  authSecret?: string | undefined;
  ws?: boolean;
  onError?: (event: Error | Event) => void;
}

export const useDocSync = ({
  notebookId,
  editor,
  authSecret,
  onError,
}: UseDocSyncProps): DocSyncEditor | undefined => {
  const [docSync, setDocSync] = useState<DocSyncEditor | undefined>(undefined);

  useEffect(() => {
    const ds =
      editor &&
      createDocSyncEditor(editor, notebookId, {
        authSecret,
        onError,
      });
    if (ds) {
      setDocSync(ds);
    }

    return () => {
      ds?.disconnect();
      ds?.destroy();
    };
  }, [authSecret, editor, notebookId, onError]);

  return docSync;
};
