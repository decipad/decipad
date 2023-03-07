import { AST, decilang, getExprRef, Program } from '@decipad/computer';
import { ELEMENT_DATA_SET, ELEMENT_DATA_SET_ROW } from '@decipad/editor-types';
import { assertElementType, astNode } from '@decipad/editor-utils';
import { getNodeString } from '@udecode/plate';
import { InteractiveLanguageElement } from '../types';
import { statementToIdentifiedBlock } from '../utils/statementToIdentifiedBlock';

interface ColumnDefWithId {
  id: string;
  tableColumnName: string;
  tableColumnAssign: AST.TableColumnAssign;
  tableColumn: AST.TableColumn;
}

export const DataSet: InteractiveLanguageElement = {
  type: ELEMENT_DATA_SET,
  getParsedBlockFromElement: async (
    _editor,
    _computer,
    element
  ): Promise<Program> => {
    assertElementType(element, ELEMENT_DATA_SET);

    if (!element.source) return [];

    const datasetName = getNodeString(element.children[0]);

    if (element.sourceType === 'notebook-var') {
      const newVar = decilang`${{ name: datasetName }} = ${{
        name: getExprRef(element.source),
      }}`;

      const block = statementToIdentifiedBlock(element.id, newVar, datasetName);
      return [block];
    }

    const columnReassign = element.children
      .slice(1)
      .map((col): ColumnDefWithId | undefined => {
        assertElementType(col, ELEMENT_DATA_SET_ROW);
        if (!col.sourceColumn || !element.source) return undefined;

        let sourceColumn: AST.Expression | undefined;

        const dataSetColumnName = col.children[0].children[0].text;
        if (element.sourceType === 'notebook-table') {
          sourceColumn = astNode('ref', getExprRef(col.sourceColumn));
        }

        if (element.sourceType === 'live-connection') {
          sourceColumn = astNode(
            'property-access',
            astNode('ref', getExprRef(element.source)),
            col.sourceColumn
          );
        }
        if (!sourceColumn) return undefined;

        if (col.unit) {
          if (col.unit === '%') {
            sourceColumn = astNode(
              'directive',
              'as',
              sourceColumn,
              astNode('generic-identifier', '%')
            );
          } else {
            sourceColumn = decilang<AST.Expression>`${sourceColumn} ${col.unit}`;
          }
        }

        return {
          id: col.id,
          tableColumnName: dataSetColumnName,
          tableColumnAssign: astNode(
            'table-column-assign',
            astNode('tablepartialdef', datasetName),
            astNode('coldef', dataSetColumnName),
            sourceColumn
          ),
          tableColumn: astNode(
            'table-column',
            astNode('coldef', dataSetColumnName),
            sourceColumn
          ),
        };
      })
      .filter((n): n is ColumnDefWithId => n !== undefined);

    const tableAst = astNode('table', astNode('tabledef', datasetName));
    const identifiedTable = statementToIdentifiedBlock(
      element.id,
      tableAst,
      datasetName
    );

    const identifiedColumns = columnReassign.map((c) =>
      statementToIdentifiedBlock(
        c.id,
        c.tableColumnAssign,
        datasetName,
        c.tableColumnName
      )
    );

    return [identifiedTable, ...identifiedColumns];
  },
};
