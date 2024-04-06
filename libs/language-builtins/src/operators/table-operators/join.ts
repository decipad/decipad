/* eslint-disable no-await-in-loop */
// eslint-disable-next-line no-restricted-imports
import { Type, buildType } from '@decipad/language-types';
import type { FullBuiltinSpec } from '../../interfaces';
import { getDefined, produce, unique } from '@decipad/utils';

export const joinFunctorNoAutomap: FullBuiltinSpec['functorNoAutomap'] = async (
  [condition],
  _,
  utils
) =>
  (
    await Type.combine(
      condition.isColumn(),
      (await condition.reducedToLowest()).isScalar('boolean')
    )
  ).mapType(async () => {
    const sourceTables: Type[] = [];
    let column = condition;

    while ((await column.isScalar('boolean')).errorCause != null) {
      console.log('column', column);
      const sourceType =
        column.indexedBy != null
          ? await utils.retrieveIndexByName(column.indexedBy)?.isTable()
          : undefined;
      if (sourceType == null) {
        return buildType.impossible('Could not find table to join on');
      }
      const sourceTable = await sourceType.isTable();
      if (sourceTable.errorCause) {
        return sourceTable;
      }
      sourceTables.push(sourceTable);
      column = await column.reduced();
    }

    console.log('sourceTables', sourceTables);
    const uniqueSourceTables = unique(sourceTables);
    if (uniqueSourceTables.length !== 1) {
      return buildType.impossible('Could not find table to join on');
    }

    return uniqueSourceTables.reduce((resultTable, sourceTable) =>
      produce(resultTable, (table) => {
        table.columnTypes = getDefined(table.columnTypes).concat(
          getDefined(sourceTable.columnTypes)
        );
        table.columnNames = getDefined(table.columnNames).concat(
          getDefined(sourceTable.columnNames).map(
            (name) => `${sourceTable.indexedBy}_${name}`
          )
        );
      })
    );
  });

export const joinValuesNoAutomap: FullBuiltinSpec['fnValuesNoAutomap'] = async (
  [condition],
  [conditionType]
) => {};
