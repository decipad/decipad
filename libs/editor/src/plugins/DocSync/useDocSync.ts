import { useEffect, useState } from 'react';
import { Editor } from 'slate';
import { withDocSync, DocSyncEditor } from '@decipad/docsync';

interface IUseDocSync {
  padId: string;
  editor: Editor | undefined;
}

export const useDocSync = ({
  padId,
  editor,
}: IUseDocSync): DocSyncEditor | undefined => {
  const [docSync, setDocSync] = useState<DocSyncEditor | undefined>(undefined);

  useEffect(() => {
    if (padId && editor) {
      const ds = withDocSync(editor, padId);
      setDocSync(ds);
      return () => ds.destroy();
    }
    return undefined;
  }, [padId, editor]);

  return docSync;
};
