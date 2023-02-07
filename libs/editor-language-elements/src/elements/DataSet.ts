import { getExprRef, Program } from '@decipad/computer';
import { ELEMENT_DATA_SET, ELEMENT_DATA_SET_ROW } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { InteractiveLanguageElement } from '../types';
import { parseElementAsSourceCode } from '../utils/parseElementAsSourceCode';

export const DataSet: InteractiveLanguageElement = {
  type: ELEMENT_DATA_SET,
  getParsedBlockFromElement: async (
    _editor,
    computer,
    element
  ): Promise<Program> => {
    assertElementType(element, ELEMENT_DATA_SET);

    const columns = computer.getAllColumns$.get(element.source);
    const columnReassign = element.children
      .slice(1)
      .map((col) => {
        assertElementType(col, ELEMENT_DATA_SET_ROW);
        if (!col.sourceColumn || !element.source) return '';
        return `${col.children[0].children[0].text}=${getExprRef(
          element.source
        )}.${
          columns.find(
            (column) =>
              (element.sourceType === 'notebook-table'
                ? column.blockId
                : column.columnName) === col.sourceColumn
          )?.columnName
        }`;
      })
      .filter((n) => n.length > 0)
      .map((n) => `${n}\n`);

    if (columns.length === 0 || columnReassign.length === 0) return [];

    const text = `${element.children[0].children[0].text}={${columnReassign}}`;
    return parseElementAsSourceCode(element.id, text);
  },
};
