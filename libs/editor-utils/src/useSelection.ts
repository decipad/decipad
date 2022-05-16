import { dequal } from 'dequal';
import { useEffect, useState } from 'react';
import { Selection } from 'slate';
import { useTPlateEditorRef } from '@decipad/editor-types';

export const useSelection = (): Selection => {
  // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
  const editor = useTPlateEditorRef()!;
  const [selection, setSelection] = useState<Selection>(editor.selection);
  useEffect(() => {
    const { onChange } = editor;
    editor.onChange = () => {
      const newSelection = editor.selection;
      if (!dequal(newSelection, selection)) {
        setSelection(newSelection);
      }
      onChange();
    };
    return () => {
      editor.onChange = onChange;
    };
  }, [editor, selection]);

  return selection;
};
