/* eslint-disable import/no-extraneous-dependencies */
import { bench, describe } from 'vitest';
import { tree } from '../tree';
// eslint-disable-next-line no-restricted-imports
import { buildType, Value } from '@decipad/language-types';
import { makeContext } from '../../utils/testUtils';
import { BuiltinContextUtils } from '../../types';
import { from, slice } from '@decipad/generator-utils';

const randomWords = (count: number) =>
  Array.from({ length: count }, () => Math.random().toString(36).substring(7));

const generator = <T>(col: Array<T>) => {
  const colGen = from(col);
  return (start?: number, end?: number) => slice(colGen, start, end);
};

describe('tree', () => {
  let context: BuiltinContextUtils;

  const rowCount = 2_000;

  const sourceTable = Value.Table.fromMapping({
    Column1: Value.LeanColumn.fromGeneratorAndType(
      generator(randomWords(rowCount)),
      { kind: 'string' }
    ),
    Column2: Value.LeanColumn.fromGeneratorAndType(
      generator(randomWords(rowCount)),
      { kind: 'string' }
    ),
    Column3: Value.LeanColumn.fromGeneratorAndType(
      generator(randomWords(rowCount)),
      { kind: 'string' }
    ),
    Column4: Value.LeanColumn.fromGeneratorAndType(
      generator(randomWords(rowCount)),
      { kind: 'string' }
    ),
  });

  bench(
    `make tree values from ${rowCount} rows table with 4 columns of strings and no options`,
    async () => {
      await tree.fnValuesNoAutomap!(
        [sourceTable],
        [
          buildType.table({
            columnNames: sourceTable.columnNames,
            columnTypes: sourceTable.columns.map(() => buildType.string()),
          }),
        ],
        context,
        []
      );
    },
    {
      throws: true,
      setup: () => {
        context = makeContext();
      },
    }
  );
});
