import { Program } from '@decipad/computer';
import { ELEMENT_DATA_SET, ELEMENT_DATA_SET_ROW } from '@decipad/editor-types';
import { assertElementType } from '@decipad/editor-utils';
import { InteractiveLanguageElement } from '../types';
import { parseElementAsSourceCode } from '../utils/parseElementAsSourceCode';
import { weakMapMemoizeInteractiveElementOutput } from '../utils/weakMapMemoizeInteractiveElementOutput';

export const DataSet: InteractiveLanguageElement = {
  type: ELEMENT_DATA_SET,
  getParsedBlockFromElement: weakMapMemoizeInteractiveElementOutput(
    async (_editor, computer, element): Promise<Program> => {
      assertElementType(element, ELEMENT_DATA_SET);

      const columns = computer.getAllColumns$.get(element.source);
      const columnReassign = element.children
        .slice(1)
        .map((col) => {
          assertElementType(col, ELEMENT_DATA_SET_ROW);
          if (col.sourceColumn) {
            return `${col.children[0].children[0].text}=exprRef_${
              element.source
            }.${
              columns.find((column) => column.blockId === col.sourceColumn)
                ?.columnName
            }`;
          }
          return '';
        })
        .filter((n) => n.length > 0)
        .map((n) => `${n}\n`);

      if (columns.length === 0 || columnReassign.length === 0) return [];

      const text = `${element.children[0].children[0].text}={${columnReassign}}`;
      return parseElementAsSourceCode(element.id, text);
    }
  ),
};
