import { ActionHandler, ActionParams, ActionResult } from '.';
import { getTableById } from './utils/getTablebyId';
import { removeNodes, setNodes, withoutNormalizing } from '@udecode/plate';
import { getTableColumnIndexByName } from './utils/getTableColumnIndexByName';
import { TableHeaderElement } from '@decipad/editor-types';

type UnsetTableColumnFormulaParams = ActionParams<'unsetTableColumnFormula'>;
type UnsetTableColumnFormulaResult = ActionResult<'unsetTableColumnFormula'>;

export const unsetTableColumnFormula: ActionHandler<
  UnsetTableColumnFormulaParams,
  UnsetTableColumnFormulaResult
> = (editor, { tableId, columnName }) => {
  const [table, tablePath] = getTableById(editor, tableId);
  const headerIndex = getTableColumnIndexByName(table, columnName);
  const headerRow = table.children[1];
  const header = headerRow.children[headerIndex];
  const updateHeaderIndex = [...tablePath, headerIndex + 1];
  const formulaIndex = table.children[0].children.findIndex(
    (form) => form.columnId === header.id
  );
  withoutNormalizing(editor, () => {
    if (formulaIndex >= 0) {
      // need to remove the formula element
      const formulaPath = [...tablePath, 0, formulaIndex];
      removeNodes(editor, {
        at: formulaPath,
      });
    }
    setNodes<TableHeaderElement>(
      editor,
      {
        cellType: { kind: 'anything' },
      },
      { at: updateHeaderIndex }
    );
  });
};
