import { ELEMENT_INTEGRATION } from '@decipad/editor-types';
import { InteractiveLanguageElement } from '../types';
import {
  Program,
  Result,
  astNode,
  buildType,
  isTableResult,
} from '@decipad/computer';
import { assertElementType } from '@decipad/editor-utils';
import { importFromJSONAndCoercions } from '@decipad/import';
import { serializeType, deserializeType } from '@decipad/remote-computer';
import { zip } from '@decipad/utils';
import { getNodeString } from '@udecode/plate-common';

type ExternalData = [string, Result.Result];

export const Integrations: InteractiveLanguageElement = {
  type: ELEMENT_INTEGRATION,
  getParsedBlockFromElement: async (
    _editor,
    computer,
    element
  ): Promise<Program> => {
    assertElementType(element, ELEMENT_INTEGRATION);

    const importedResult = importFromJSONAndCoercions(
      element.integrationType.latestResult,
      element.typeMappings
    );

    if (importedResult == null) {
      return [];
    }

    const [program, externalData] = getProgramBlock(
      element.id,
      getNodeString(element.children[0]),
      importedResult
    );

    //
    // But now this function has side effects...
    //

    computer.pushExternalDataUpdate(element.id, externalData);

    return program;
  },
};

export function getProgramBlock(
  blockId: string,
  variableName: string,
  computerResult: Result.Result
): [Program, Array<ExternalData>] {
  if (typeof computerResult.value === 'symbol') {
    return [[], []];
  }

  const program: Program = [];
  const externalData: Array<ExternalData> = [];

  if (isTableResult(computerResult)) {
    const { type, value } = computerResult as Result.Result<
      'table' | 'materialized-table'
    >;

    program.push(
      // Table = {}
      {
        type: 'identified-block',
        id: blockId,
        block: {
          id: blockId,
          type: 'block',
          args: [astNode('table', astNode('tabledef', variableName))],
        },
        definesVariable: variableName,
      }
    );

    for (const [index, [colName, colType]] of zip(
      type.columnNames,
      type.columnTypes
    ).entries()) {
      const dataRef = `${blockId}--${index}`;

      // Table.Column = {Data}
      program.push({
        type: 'identified-block',
        id: dataRef,
        block: {
          id: dataRef,
          type: 'block',
          args: [
            astNode(
              'table-column-assign',
              astNode('tablepartialdef', variableName),
              astNode('coldef', colName),
              astNode('externalref', dataRef)
            ),
          ],
        },
        definesTableColumn: [variableName, colName],
      });

      // the {Data} for the thing above
      externalData.push([
        dataRef,
        {
          type: serializeType(
            buildType.column(deserializeType(colType), variableName, index)
          ),
          value: value[index],
        },
      ]);
    }
  } else {
    externalData.push([
      blockId,
      {
        type: serializeType(computerResult.type),
        value: computerResult.value,
      },
    ]);

    program.push({
      type: 'identified-block',
      id: blockId,
      block: {
        id: blockId,
        type: 'block',
        args: [
          astNode(
            'assign',
            astNode('def', variableName),
            astNode('externalref', blockId)
          ),
        ],
      },
    });
  }

  return [program, externalData];
}
