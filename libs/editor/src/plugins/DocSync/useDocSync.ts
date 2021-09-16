import { useEffect, useState } from 'react';
import { Editor } from 'slate';
import { withDocSync, DocSync } from '@decipad/docsync';

interface IUseDocSync {
  padId: string;
  editor: Editor | undefined;
}

export const useDocSync = ({ padId, editor }: IUseDocSync): DocSync | null => {
  const [docSync, setDocSync] = useState<DocSync | undefined>(undefined);

  useEffect(() => {
    if (padId && editor) {
      const ds = withDocSync(padId, editor);
      setDocSync(ds);
      return () => ds.destroy();
    }
    return undefined;
  }, [padId, editor]);

  return docSync;
};
