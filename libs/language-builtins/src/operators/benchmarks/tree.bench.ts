/* eslint-disable import/no-extraneous-dependencies */
import { bench, describe } from 'vitest';
import { tree } from '../tree';
// eslint-disable-next-line no-restricted-imports
import { buildType, Value } from '@decipad/language-types';
import { makeContext } from '../../utils/testUtils';
import { BuiltinContextUtils } from '../../types';

const randomWords = (count: number) =>
  Array.from({ length: count }, () => Math.random().toString(36).substring(7));

describe('tree', () => {
  let context: BuiltinContextUtils;

  const rowCount = 1000;

  const sourceTable = Value.Table.fromMapping({
    Column1: Value.Column.fromValues(
      randomWords(rowCount).map(Value.StringValue.fromValue)
    ),
    Column2: Value.Column.fromValues(
      randomWords(rowCount).map(Value.StringValue.fromValue)
    ),
    Column3: Value.Column.fromValues(
      randomWords(rowCount).map(Value.StringValue.fromValue)
    ),
    Column4: Value.Column.fromValues(
      randomWords(rowCount).map(Value.StringValue.fromValue)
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
      iterations: 1,
      throws: true,
      setup: () => {
        context = makeContext();
      },
    }
  );
});
