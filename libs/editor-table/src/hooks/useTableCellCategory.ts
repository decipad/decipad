import {
  ELEMENT_TD,
  ELEMENT_TH,
  TableCellElement,
  TableHeaderElement,
} from '@decipad/editor-types';
import { isElementOfType } from '@decipad/editor-utils';
import { useEditorChange } from '@decipad/react-contexts';
import { findNodePath, getNode, getNodeString } from '@udecode/plate';
import { useState } from 'react';

export const useTableCellCategory = (
  element: TableCellElement | TableHeaderElement
): string[] => {
  const [categories, setCategories] = useState<string[]>([]);
  useEditorChange(setCategories, (editor) => {
    if (element.type === ELEMENT_TD) {
      const path = findNodePath(editor, element);
      if (path) {
        const columnIndex = path[path.length - 1];
        const tablePath = path.slice(0, -2);
        const headerPath = [...tablePath, 1, columnIndex];
        const header = getNode(editor, headerPath);
        if (
          header &&
          isElementOfType(header, ELEMENT_TH) &&
          header.cellType.kind === 'category'
        ) {
          let rowIndex = 2;
          let ended = false;
          const items: string[] = [];
          while (!ended) {
            const cellPath = [...tablePath, rowIndex, columnIndex];
            const cell = getNode<TableCellElement>(editor, cellPath);
            if (cell && cell.type === ELEMENT_TD) {
              items.push(getNodeString(cell));
              rowIndex += 1;
            } else {
              ended = true;
            }
          }
          return items.sort();
        }
      }
    }
    return [];
  });
  return categories;
};
