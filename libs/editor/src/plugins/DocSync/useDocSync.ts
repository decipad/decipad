import { useMemo } from 'react';
import { PlateEditor } from '@udecode/plate';
import { withDocSync, DocSyncEditor } from '@decipad/docsync';

export type { DocSyncEditor };

interface IUseDocSync {
  padId: string;
  editor: PlateEditor;
  authSecret?: string | undefined;
}

export const useDocSync = ({
  padId,
  editor,
  authSecret,
}: IUseDocSync): DocSyncEditor => {
  return useMemo<DocSyncEditor>(
    () => editor && withDocSync(editor, padId, { authSecret }),
    [padId, editor, authSecret]
  );
};
