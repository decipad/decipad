import { useMyEditorRef } from '@decipad/editor-types';
import { getStartPoint, useElement, findNodePath } from '@udecode/plate-common';
import { useCallback } from 'react';
import { setSelection } from '@decipad/editor-utils';
import { useNotebookMetaData } from '@decipad/react-contexts';

export const useEditElement = (): (() => void) => {
  const editor = useMyEditorRef();
  const element = useElement();
  const { setSidebar } = useNotebookMetaData();

  return useCallback(() => {
    const path = findNodePath(editor, element);
    if (!path) return;
    const point = getStartPoint(editor, path);
    setSelection(editor, { anchor: point, focus: point });
    setSidebar({ type: 'default-sidebar', selectedTab: 'format' });
  }, [editor, element, setSidebar]);
};
