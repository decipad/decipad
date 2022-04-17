import { DocSyncEditor, createDocSyncEditor } from '@decipad/docsync';
import { TEditor } from '@udecode/plate';
import { useEffect, useState } from 'react';

export type { DocSyncEditor };

interface UseDocSyncProps {
  notebookId: string;
  editor?: TEditor;
  authSecret?: string | undefined;
  ws?: boolean;
  connectBc?: boolean;
  onError?: (event: Error | Event) => void;
}

export const useDocSync = ({
  notebookId,
  editor,
  authSecret,
  ws = true,
  connectBc = true,
  onError,
}: UseDocSyncProps): DocSyncEditor | undefined => {
  const [docSync, setDocSync] = useState<DocSyncEditor | undefined>(undefined);

  useEffect(() => {
    const ds =
      editor &&
      createDocSyncEditor(editor, notebookId, {
        authSecret,
        ws,
        connectBc,
        onError,
      });
    if (ds) {
      setDocSync(ds);
    }

    return () => {
      ds?.disconnect();
      ds?.destroy();
    };
  }, [authSecret, connectBc, editor, notebookId, onError, ws]);

  return docSync;
};
