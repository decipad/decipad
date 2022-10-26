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
      const path = findNodePath(editor, nodeToNormalize || element);
      // in some CodeLine component tests path won't be defined
      if (path) {
        editor.normalizeNode([nodeToNormalize || element, path!]);
      }
    }
  }, [selected, editor, element, nodeToNormalize]);
};
