import {
  CodeLineElement,
  MyEditor,
  MyElement,
  TableColumnFormulaElement,
  TableElement,
} from '@decipad/editor-types';
import { findNodePath } from '@udecode/plate';
import { useEffect } from 'react';
import { useSelected } from 'slate-react';

export const useOnBlurNormalizeSmartRefs = (
  editor: MyEditor,
  element: CodeLineElement | TableColumnFormulaElement | TableElement,
  nodeToNormalize?: MyElement
) => {
  const selected = useSelected();
  useEffect(() => {
    if (!selected) {
      editor.normalizeNode([
        nodeToNormalize ?? element,
        findNodePath(editor, nodeToNormalize ?? element)!,
      ]);
    }
  }, [selected]);
};
