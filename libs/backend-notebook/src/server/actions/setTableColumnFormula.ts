import { ActionHandler, ActionParams, ActionResult } from '.';
import { getTableById } from './utils/getTablebyId';
import {
  insertNodes,
  insertText,
  setNodes,
  withoutNormalizing,
} from '@udecode/plate';
import { getTableColumnIndexByName } from './utils/getTableColumnIndexByName';
import { TableHeaderElement } from '@decipad/editor-types';
import { TableColumnFormulaElement } from '../../../../editor-types/src/table';
import { nanoid } from 'nanoid';

type SetTableColumnFormulaParams = ActionParams<'setTableColumnFormula'>;
type SetTableColumnFormulaResult = ActionResult<'setTableColumnFormula'>;

export const setTableColumnFormula: ActionHandler<
  SetTableColumnFormulaParams,
  SetTableColumnFormulaResult
> = (editor, { tableId, columnName, formula }) => {
  const [table, tablePath] = getTableById(editor, tableId);
  const headerIndex = getTableColumnIndexByName(table, columnName);
  const headerRow = table.children[1];
  const header = headerRow.children[headerIndex];
  const updateHeaderIndex = [...tablePath, headerIndex + 1];
  const formulaIndex = table.children[0].children.findIndex(
    (form) => form.columnId === header.id
  );
  withoutNormalizing(editor, () => {
    if (formulaIndex < 0) {
      // need to create the formula element
      const formulaElement: TableColumnFormulaElement = {
        type: 'table-column-formula',
        id: nanoid(),
        columnId: header.id,
        children: [{ text: formula }],
      };
      const formulaPath = [...tablePath, 0, table.children[0].children.length];
      insertNodes(editor, formulaElement, {
        at: formulaPath,
      });
    } else {
      // change the formula
      insertText(editor, formula, { at: [...tablePath, 0, formulaIndex] });
    }
    setNodes<TableHeaderElement>(
      editor,
      {
        cellType: { kind: 'table-formula' },
      },
      { at: updateHeaderIndex }
    );
  });
};
