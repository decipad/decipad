import { useEffect, useState } from 'react';
import type { MyEditor } from '@decipad/editor-types';
import { useNotebookRoute } from '@decipad/routing';
import { useNotebookWithIdState } from '@decipad/notebook-state';

export function useActiveEditor(): MyEditor | undefined {
  const { tabId } = useNotebookRoute();
  const controller = useNotebookWithIdState((s) => s.controller);

  const [editor, setEditor] = useState<MyEditor | undefined>(undefined);

  useEffect(() => {
    if (!controller) {
      setEditor(undefined);
      return;
    }

    setEditor(controller.getTabEditor(tabId));
  }, [controller, tabId]);

  return editor;
}
