import { Result, SerializedTypes } from '@decipad/language';
import { getDefined } from '@decipad/utils';
import { getIdentifierString } from '../utils';
import { deduplicateColumnResults } from './deduplicateColumnResults';
import type { ColumnDesc, Computer } from './Computer';
import { IdentifiedResult, NotebookResults } from '../types';

function getTableColumns(
  computer: Computer,
  b: IdentifiedResult,
  filterForBlockId?: string
): ColumnDesc[] {
  if (b.result?.type.kind === 'table') {
    if (filterForBlockId && b.id !== filterForBlockId) {
      return [];
    }
    // external data results in a single table
    if (computer.latestExternalData.has(b.id)) {
      const extData = getDefined(computer.latestExternalData.get(b.id));
      if (extData.type.kind !== 'table') {
        return [];
      }
      return b.result.type.columnNames.map((columnName, columnIndex) => {
        const result = {
          type: {
            kind: 'column',
            cellType: (extData.type as SerializedTypes.Table).columnTypes[
              columnIndex
            ],
          },
          value: (extData.value as Result.Result<'table'>['value'])[
            columnIndex
          ],
        } as Result.Result<'column'>;
        const tableName = computer.getSymbolDefinedInBlock(b.id);
        return {
          tableName: tableName ?? 'unnamed',
          columnName,
          result,
        };
      });
    } else {
      const statement = computer.latestProgram.find((p) => p.id === b.id)?.block
        ?.args[0];
      if (
        (statement?.type !== 'table' && statement?.type !== 'assign') ||
        !b.result?.value ||
        !b.result?.type
      ) {
        return [];
      }
      const tableName = getIdentifierString(statement.args[0]);
      return b.result.type.columnNames.map((columnName, columnIndex) => {
        const result = {
          type: {
            kind: 'column',
            cellType: (b.result.type as Result.Result<'table'>['type'])
              .columnTypes[columnIndex],
          },
          value: (b.result.value as Result.Result<'table'>['value'])[
            columnIndex
          ],
        } as Result.Result<'column'>;
        return {
          tableName,
          columnName,
          result,
        };
      });
    }
  }
  return [];
}

export function getAllColumns(
  computer: Computer,
  results: NotebookResults,
  filterForBlockId?: string
): ColumnDesc[] {
  return Object.values(results.blockResults)
    .flatMap((b) => {
      if (b.type === 'computer-result' && b.result?.type.kind === 'table') {
        return getTableColumns(computer, b, filterForBlockId);
      } else if (b.result?.type.kind === 'column') {
        const statement = computer.latestProgram.find((p) => p.id === b.id)
          ?.block?.args[0];
        if (statement?.type !== 'table-column-assign') {
          return [];
        }

        const tableName = getIdentifierString(statement.args[0]);
        if (filterForBlockId) {
          const blockId = computer.getVarBlockId(tableName);
          if (blockId !== filterForBlockId) {
            return [];
          }
        }
        const columnName = getIdentifierString(statement.args[1]);
        return [
          {
            tableName,
            columnName,
            result: b.result as Result.Result<'column'>,
            blockId: b.id,
          },
        ];
      }

      return [];
    })
    .reduce(deduplicateColumnResults, []);
}
