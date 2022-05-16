import { createNormalizerPluginFactory } from '@decipad/editor-plugins';
import {
  ELEMENT_TABLE,
  ELEMENT_TABLE_COLUMN_FORMULA,
  isText,
  TableColumnFormulaElement,
  TableHeaderElement,
} from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { Transforms } from 'slate';

export const createNormalizeTableFormulaPlugin = createNormalizerPluginFactory({
  name: 'NORMALIZE_TABLE_HEADER_PLUGIN',
  elementType: ELEMENT_TABLE,
  plugin: (editor) => (entry) => {
    const [element, path] = entry;
    assertElementType(element, ELEMENT_TABLE);

    const [caption, firstRow] = element.children;
    const [, ...formulas] = caption.children;
    const headersWithFormulas = firstRow.children.filter(
      (th) => th.cellType.kind === 'table-formula'
    );

    const columnIdToHeader = new Map<string, TableHeaderElement>();
    for (const header of headersWithFormulas) {
      columnIdToHeader.set(header.id, header);
    }

    // insert missing formulas
    for (const header of headersWithFormulas) {
      const captionChildIndex = caption.children.findIndex(
        (el) => !isText(el) && el.columnId === header.id
      );
      if (captionChildIndex < 0) {
        Transforms.insertNodes(
          editor,
          {
            type: ELEMENT_TABLE_COLUMN_FORMULA,
            columnId: header.id,
            children: [{ text: '1 + 1' }],
          } as TableColumnFormulaElement,
          { at: [...path, 0, captionChildIndex] }
        );
        return true;
      }
    }

    // delete formulas that don't have a column
    for (const formula of formulas) {
      if (!columnIdToHeader.has(formula.columnId)) {
        Transforms.delete(editor, {
          at: [...path, 0, caption.children.indexOf(formula)],
        });
        return true;
      }
    }

    // TODO: sort formulas like the columns

    return false;
  },
});
