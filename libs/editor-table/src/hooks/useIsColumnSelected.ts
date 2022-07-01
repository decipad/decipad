import { useEffect, useState } from 'react';
import { findNodePath, isCollapsed } from '@udecode/plate';
import {
  TableCellElement,
  TableHeaderElement,
  useTEditorRef,
} from '@decipad/editor-types';
import { Path } from 'slate';

export const useIsColumnSelected = (
  element: TableCellElement | TableHeaderElement
): boolean => {
  const editor = useTEditorRef();
  const [isColumnSelected, setIsColumnSelected] = useState(false);

  useEffect(() => {
    const { onChange } = editor;

    editor.onChange = () => {
      let selected = false;
      const { selection } = editor;
      if (selection && isCollapsed(selection)) {
        const path = findNodePath(editor, element);
        if (path) {
          const tablePath = path.slice(0, -2);
          if (tablePath.length) {
            const selectedPath = selection.anchor.path;
            const selectedTablePath = selectedPath.slice(0, -3);
            if (Path.equals(selectedTablePath, tablePath)) {
              const selectedSubTablePath = selectedPath[tablePath.length];
              const columnIndex = path[path.length - 1];
              selected =
                selectedSubTablePath >= 2 &&
                columnIndex === selectedPath[selectedPath.length - 2];
            }
          }
        }
      }

      setIsColumnSelected(selected);

      onChange();
    };

    return () => {
      editor.onChange = onChange;
    };
  }, [editor, element]);

  return isColumnSelected;
};
