/* eslint-disable no-await-in-loop */
import {
  from,
  slice,
  fromGeneratorPromise,
  all,
  zip,
} from '@decipad/generator-utils';
// eslint-disable-next-line no-restricted-imports
import type { Result, Type } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { getInstanceof, getTrue } from '@decipad/utils';

const validateRenderJoinedTableParams = (
  sourceTables: Value.Value[],
  sourceTableTypes: Type[]
) => {
  const expectedLength = sourceTables.length;
  if (expectedLength !== sourceTableTypes.length) {
    throw new Error(
      `Mismatch length between sourceTables (${expectedLength}) and sourceTableTypes (${sourceTableTypes.length})`
    );
  }
};

const toGen = (result: Result.OneResult): AsyncGenerator<Result.OneResult> => {
  if (Array.isArray(result)) {
    return from(result);
  }
  if (typeof result === 'function') {
    return result();
  }
  return from([result]);
};

const valueToGen = async (
  value: Value.Value
): Promise<AsyncGenerator<Result.OneResult>> => {
  return toGen(await value.getData());
};

const renderJoinedColumns = async (
  sourceTables: Value.Table[],
  conditions: Result.OneResult,
  indent = 0
): Promise<AsyncGenerator<Result.OneResult[]>> => {
  const [firstTable, ...restTables] = sourceTables;

  const firstTableColumnGens = (await all(valueToGen(firstTable))).map(toGen);
  const firstTableRows = zip(...firstTableColumnGens);
  const conditionsGen = await toGen(conditions);

  return (async function* generateJoinedColumns() {
    // eslint-disable-next-line no-constant-condition
    for await (const conditionValue of conditionsGen) {
      console.log(`condition (${indent})`, conditionValue);

      const row = await firstTableRows.next();
      if (row.done) {
        break;
      }

      const isFinalCondition = restTables.length === 0;
      getTrue(
        !isFinalCondition || typeof conditionValue === 'boolean',
        'Expected boolean value for final condition'
      );
      if (!conditionValue) {
        getTrue(
          isFinalCondition,
          'Unexpected falsy condition value for non-final condition'
        );
        console.log(`skipping row (${indent})`, row.value);
        continue;
      }

      if (isFinalCondition) {
        yield await all(toGen(row.value));
        continue;
      }

      const restColumnsGen = await renderJoinedColumns(
        restTables,
        conditionValue,
        indent + 1
      );

      for await (const restRow of restColumnsGen) {
        const finalRow = [...(await all(toGen(row.value))), ...restRow];
        console.log(`finalRow (${indent})`, restRow);
        yield finalRow;
      }
    }
  })();
};
export const joinedTable = async (
  sourceTables: Value.Value[],
  sourceTableTypes: Type[],
  targetColumnNames: string[],
  condition: Value.ColumnLikeValue
): Promise<Value.TableValue> => {
  validateRenderJoinedTableParams(sourceTables, sourceTableTypes);
  return Value.GeneratorTable.fromNamedColumns((start = 0, end = Infinity) => {
    const genP = condition.getData().then(async (conditionData) => {
      console.log('---------------------', { start, end, targetColumnNames });
      return renderJoinedColumns(
        sourceTables.map((table) => getInstanceof(table, Value.Table)),
        conditionData
      );
    });
    return slice(fromGeneratorPromise(genP), start, end);
  }, targetColumnNames);
};
