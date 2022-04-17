import { DocSyncEditor, withDocSync } from '@decipad/docsync';
import { TEditor } from '@udecode/plate';
import { useMemo } from 'react';

export type { DocSyncEditor };

interface IUseDocSync<E extends TEditor> {
  notebookId: string;
  editor: E | undefined;
  authSecret?: string | undefined;
  ws?: boolean;
  onError?: (event: Error | Event) => void;
}

export const useDocSync = <E extends TEditor>({
  notebookId,
  editor,
  authSecret,
  ws = true,
  onError,
}: IUseDocSync<E>): DocSyncEditor<E> | undefined => {
  const docSync = useMemo<DocSyncEditor<E> | undefined>(
    () =>
      editor &&
      withDocSync(editor, notebookId, {
        authSecret,
        ws,
        onError,
      }),
    [editor, notebookId, authSecret, ws, onError]
  );
  return docSync;
};
