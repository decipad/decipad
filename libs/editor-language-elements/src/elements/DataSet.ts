import { AST, getExprRef, Program, Unit } from '@decipad/computer';
import { ELEMENT_DATA_SET, ELEMENT_DATA_SET_ROW } from '@decipad/editor-types';
import { assertElementType, astNode } from '@decipad/editor-utils';
import DeciNumber from '@decipad/number';
import { getNodeString } from '@udecode/plate';
import { TableColumn } from 'libs/language/src/parser/ast-types';
import { unitToAST } from 'libs/parse/src/utils/unitToAST';
import { InteractiveLanguageElement } from '../types';
import { statementToIdentifiedBlock } from '../utils/statementToIdentifiedBlock';

export const DataSet: InteractiveLanguageElement = {
  type: ELEMENT_DATA_SET,
  getParsedBlockFromElement: async (
    _editor,
    computer,
    element
  ): Promise<Program> => {
    assertElementType(element, ELEMENT_DATA_SET);

    const columnReassign = element.children
      .slice(1)
      .map((col): TableColumn | undefined => {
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

        // If we have a new unit.
        const newUnit = unitToAST([
          {
            unit: 'john',
            known: false,
            exp: new DeciNumber(1),
            multiplier: new DeciNumber(1),
          },
        ]);

        if (newUnit) {
          sourceColumn = astNode('directive', 'as', sourceColumn, newUnit);
        }

        // if percentage
        /*
        if (false) {
          sourceColumn = astNode(
            'directive',
            'as',
            sourceColumn,
            astNode('generic-identifier', '%')
          );
        }
        */

        /*
        sourceColumn = astNode(
          'function-call',
          astNode('funcref', '*'),
          astNode(
            'argument-list',
            sourceColumn,
            astNode('literal', 'number', new DeciNumber('1'))
          )
        );
      */

        return astNode(
          'table-column',
          astNode('coldef', dataSetColumnName),
          sourceColumn
        );
      })
      .filter((n): n is TableColumn => n !== undefined);

    const datasetName = getNodeString(element.children[0]);
    const ast = astNode(
      'table',
      astNode('tabledef', datasetName),
      ...columnReassign
    );
    const stat = statementToIdentifiedBlock(element.id, ast, datasetName);
    // TODO: Return empty table, with the column assignment.
    return [stat];
  },
};
