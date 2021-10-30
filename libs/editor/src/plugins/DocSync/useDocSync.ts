import { useMemo } from 'react';
import { Editor } from 'slate';
import { withDocSync, DocSyncEditor } from '@decipad/docsync';

export type { DocSyncEditor };

interface IUseDocSync {
  padId: string;
  editor: Editor | undefined;
}

export const useDocSync = ({
  padId,
  editor,
}: IUseDocSync): DocSyncEditor | undefined => {
  const docSync = useMemo<DocSyncEditor | undefined>(
    () => editor && withDocSync(editor, padId),
    [padId, editor]
  );
  return docSync;
};
