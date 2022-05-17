import { useEditorChange } from '@decipad/react-contexts';
import { usePlateEditorRef } from '@udecode/plate';
import { dequal } from 'dequal';
import { useCallback, useState } from 'react';
import { Selection } from 'slate';

export const useSelection = (): Selection => {
  const editor = usePlateEditorRef();
  const [selection, setSelection] = useState<Selection>(editor.selection);
  useEditorChange(
    useCallback(() => {
      const newSelection = editor.selection;
      if (!dequal(newSelection, selection)) {
        setSelection(newSelection);
      }
    }, [editor.selection, selection])
  );

  return selection;
};
