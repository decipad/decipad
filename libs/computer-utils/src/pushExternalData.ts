import { Computer, ProgramBlock } from '@decipad/computer-interfaces';
import { Result } from '@decipad/language-interfaces';
// eslint-disable-next-line no-restricted-imports
import { astNode } from '@decipad/language-utils';
import { zip } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import {
  serializeType,
  deserializeType,
  buildType,
} from '@decipad/language-types';

type BlockId = string;

// todo util file
export const getColumnId = (tableId: string, uniqueColumnName: string) =>
  `${tableId}--${uniqueColumnName}`;

export async function pushExtraData(
  computer: Computer,
  blockId: string,
  variableName: string,
  columnIds: string[],
  columnNames: string[]
): Promise<void> {
  const programBlocks: ProgramBlock[] = [];

  const tableNamespaceBlock: ProgramBlock = {
    type: 'identified-block',
    id: blockId,
    block: {
      id: blockId,
      type: 'block',
      args: [astNode('table', astNode('tabledef', variableName))],
    },
    definesVariable: variableName,
    isArtificial: true,
  };

  programBlocks.push(tableNamespaceBlock);

  for (const [index, [originalColumnId, columnName]] of zip(
    columnIds,
    columnNames
  ).entries()) {
    const columnId = getColumnId(blockId, originalColumnId);

    const columnProgramBlock: ProgramBlock = {
      type: 'identified-block',
      id: columnId,
      block: {
        id: columnId,
        type: 'block',
        args: [
          astNode(
            'table-column-assign',
            astNode('tablepartialdef', variableName),
            astNode('coldef', columnName),
            astNode('externalref', columnId),
            index
          ),
        ],
      },
      definesTableColumn: [variableName, columnName],
      isArtificial: true,
      artificiallyDerivedFrom: [blockId],
    };

    programBlocks.push(columnProgramBlock);
  }

  return computer.pushComputeDelta({
    program: { upsert: programBlocks },
  });
}

export async function pushExternalData(
  computer: Computer,
  blockId: string,
  variableName: string,
  computerResult: Result.Result,
  columnNameToId: Record<string, string> = {}
): Promise<void> {
  const externalDataMap = new Map<BlockId, Result.Result>();

  externalDataMap.set(blockId, computerResult);

  // TODO
  const tableResult = computerResult as Result.Result<'table'>;

  for (const [index, [columnName, columnType]] of zip(
    tableResult.type.columnNames,
    tableResult.type.columnTypes
  ).entries()) {
    const columnId = getColumnId(
      blockId,
      columnNameToId[columnName] ?? columnName
    );

    externalDataMap.set(columnId, {
      type: serializeType(
        buildType.column(deserializeType(columnType), variableName, index)
      ),
      value: tableResult.value[index],
      meta: tableResult.meta,
    });
  }

  return computer.pushComputeDelta({
    external: { upsert: externalDataMap },
  });
}

export async function pushDeleteExternalData(
  computer: Computer,
  blockId: string,
  columnNameToId: Record<string, string | undefined> = {}
): Promise<void> {
  const externalDataIds: string[] = [blockId];

  const computerResult = computer.getBlockIdResult(blockId);
  if (computerResult == null) {
    return;
  }

  if (computerResult.type === 'identified-error') {
    return computer.pushComputeDelta({ program: { remove: [blockId] } });
  }

  // wrong. Could be anything.
  const tableResult = computerResult.result as Result.Result<'table'>;

  if (computerResult.result.type.kind === 'table') {
    for (const columnName of tableResult.type.columnNames) {
      const columnId = getColumnId(
        blockId,
        columnNameToId[columnName] ?? columnName
      );

      externalDataIds.push(columnId);
    }
  }

  return computer.pushComputeDelta({
    external: { remove: externalDataIds },
    program: { remove: [blockId] },
  });
}

