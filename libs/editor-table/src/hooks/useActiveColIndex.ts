import { MyElement, useTEditorRef } from '@decipad/editor-types';
import { useHover } from '@decipad/editor-utils';
import { useEffect } from 'react';
import { findNodePath } from '@udecode/plate';
import { useTableStore } from '../contexts/tableStore';

/**
 * Set the active column index on hover.
 * @return hoverProps to set on cell
 */
export const useActiveColIndex = ({ element }: { element?: MyElement }) => {
  const editor = useTEditorRef();
  const setActiveColIndex = useTableStore().set.activeColIndex();

  const [isHovering, hoverProps] = useHover();

  useEffect(() => {
    if (isHovering) {
      const path = findNodePath(editor, element!);
      if (!path) return;

      const colIndex = path[path.length - 1];

      setActiveColIndex(colIndex);
    }
  }, [editor, element, isHovering, setActiveColIndex]);

  return { hoverProps };
};
