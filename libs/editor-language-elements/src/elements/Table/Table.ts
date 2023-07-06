import { getNodeString } from '@udecode/plate';
import { MyElement, ELEMENT_TABLE, MyEditor } from '@decipad/editor-types';
import {
  Computer,
  Program,
  AST,
  statementToIdentifiedBlock,
  getExprRef,
} from '@decipad/computer';
import { assertElementType } from '@decipad/editor-utils';
import { weakMapMemoizeInteractiveElementOutput } from '../../utils/weakMapMemoizeInteractiveElementOutput';
import { InteractiveLanguageElement } from '../../types';
import { headerToColumn } from './headerToColumn';
import { parseElementAsVariableAssignment } from '../../utils/parseElementAsVariableAssignment';
import { inferType } from '@decipad/parse';
import { getDefined } from '@decipad/utils';

export const Table: InteractiveLanguageElement = {
  type: ELEMENT_TABLE,
  getParsedBlockFromElement: weakMapMemoizeInteractiveElementOutput(
    async (
      _editor: MyEditor,
      computer: Computer,
      table: MyElement
    ): Promise<Program> => {
      assertElementType(table, ELEMENT_TABLE);

      const [caption, headerRow, ...dataRows] = table.children;
      const tableName = getNodeString(caption.children[0]);
      const rowCount = dataRows.length;

      const tableItself = statementToIdentifiedBlock(table.id, {
        type: 'table',
        args: [{ type: 'tabledef', args: [tableName, rowCount] }],
      } as AST.Table);

      const columnAssigns: Program = [];

      for (const [columnIndex, th] of headerRow.children.entries()) {
        const { columnName, errors, elementId, expression } =
          // eslint-disable-next-line no-await-in-loop
          await headerToColumn({
            computer,
            th,
            columnIndex,
            tableName,
            table,
            dataRows,
          });

        if (expression) {
          const columnAssign: AST.TableColumnAssign = {
            type: 'table-column-assign',
            args: [
              { type: 'tablepartialdef', args: [tableName] },
              { type: 'coldef', args: [columnName] },
              expression,
              columnIndex,
            ],
          };

          columnAssigns.push(
            statementToIdentifiedBlock(elementId, columnAssign),
            ...errors
          );
        } else {
          columnAssigns.push(...errors);
        }
      }

      const headerCategoryProgram: Program[] = [];
      for (const c of headerRow.children) {
        if (c.definedCategory) {
          for (const item of c.definedCategory.categoryItems) {
            let expr: string | AST.Expression;

            // eslint-disable-next-line no-await-in-loop
            const itemType = await inferType(computer, item.value, {
              type: {
                kind: 'string',
              },
            });

            if (
              itemType.type.kind === 'anything' ||
              itemType.type.kind === 'nothing'
            ) {
              expr = {
                type: 'noop',
                args: [],
              } satisfies AST.Noop;
            } else {
              expr = getDefined(itemType.coerced);
            }

            headerCategoryProgram.push(
              parseElementAsVariableAssignment(
                item.id,
                getExprRef(item.id),
                expr,
                true, // is Artificial
                c.id // When this column is deleted, we clean up.
              )
            );
          }
        }
      }

      return [tableItself, ...columnAssigns, ...headerCategoryProgram.flat()];
    }
  ),
};
