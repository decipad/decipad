import { Computer, ProgramBlock } from '@decipad/computer-interfaces';
// eslint-disable-next-line no-restricted-imports
import { astNode } from '@decipad/language-utils';

type Options =
  | {
      type: 'table';
    }
  | {
      type: 'column';
      tableName: string;
      currentColumnName: string;
    };

export async function pushResultNameChange(
  computer: Computer,
  blockId: string,
  newVarName: string,
  options: Options
): Promise<void> {
  const result = computer.getBlockIdResult(blockId);
  if (result == null) {
    throw new Error(
      'Result does not exist, check you are pushing before renaming.'
    );
  }

  if (result.type !== 'computer-result') {
    // What should we even do here?
    throw new Error('Cannot rename errored result');
  }

  if (result.result.type.kind !== 'table') {
    // Don't rename single variable values, it's easier to just
    // push them again.
    throw new Error('Currently, we only support renaming on table level.');
  }

  const renamedBlocksMap = new Map<string, ProgramBlock[]>();

  switch (options.type) {
    case 'table': {
      const tableBlock: ProgramBlock = {
        type: 'identified-block',
        id: blockId,
        block: {
          id: blockId,
          type: 'block',
          args: [astNode('table', astNode('tabledef', newVarName))],
        },
        definesVariable: newVarName,
        isArtificial: true,
      };

      renamedBlocksMap.set(blockId, [tableBlock]);
      break;
    }
    case 'column': {
      const columnId = computer.getVarBlockId(
        `${options.tableName}.${options.currentColumnName}`
      );

      if (columnId == null) {
        throw new Error(
          `Could not find a column with name ${options.tableName}.${options.currentColumnName}`
        );
      }

      const columnBlock: ProgramBlock = {
        type: 'identified-block',
        id: blockId,
        block: {
          id: columnId,
          type: 'block',
          args: [
            astNode(
              'table-column-assign',
              astNode('tablepartialdef', options.tableName),
              astNode('coldef', newVarName),
              astNode('externalref', columnId)
            ),
          ],
        },
        definesTableColumn: [options.tableName, newVarName],
        isArtificial: true,
        artificiallyDerivedFrom: [blockId],
      };

      renamedBlocksMap.set(blockId, [columnBlock]);
      break;
    }
  }

  await computer.pushComputeDelta({ extra: { upsert: renamedBlocksMap } });
}
