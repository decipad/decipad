/* eslint-disable no-await-in-loop */
import {
  from,
  slice,
  fromGeneratorPromise,
  queuedGen,
  all,
} from '@decipad/generator-utils';
// eslint-disable-next-line no-restricted-imports
import type { Result, Type } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { getInstanceof } from '@decipad/utils';

const validateRenderJoinedTableParams = (
  sourceTables: Value.Value[],
  sourceTableTypes: Type[],
  targetColumnNames?: string[]
) => {
  const expectedLength = sourceTables.length;
  if (expectedLength !== sourceTableTypes.length) {
    throw new Error('Mismatch between sourceTables and sourceTableTypes');
  }
  if (targetColumnNames && expectedLength !== targetColumnNames.length) {
    throw new Error('Mismatch between sourceTables and targetColumnNames');
  }
};

const toGen = async (
  result: Result.OneResult
): Promise<AsyncGenerator<Result.OneResult>> => {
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
  conditions: Result.OneResult
): Promise<AsyncGenerator<Result.OneResult[]>> => {
  const [firstTable, ...restTables] = sourceTables;

  const firstTableColumns = await valueToGen(firstTable);
  const conditionsGen = await toGen(conditions);

  const { push, gen, end } = queuedGen<Result.OneResult[]>();

  (async () => {
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const condition = await conditionsGen.next();
      if (condition.done) {
        break;
      }

      const conditionValue = condition.value;

      const row = await firstTableColumns.next();
      if (row.done) {
        break;
      }

      if (typeof conditionValue === 'boolean' && !conditionValue) {
        continue;
      }

      const restColumnsGen = await renderJoinedColumns(
        restTables,
        condition.value
      );

      for await (const restRow of restColumnsGen) {
        await push([...(await all(toGen(row.value))), ...restRow]);
      }
    }
  })().catch((e) => {
    console.error('Error generating joined columns');
    console.error(e);
    end(e);
  });

  return gen();
};
export const joinedTable = async (
  sourceTables: Value.Value[],
  sourceTableTypes: Type[],
  targetColumnNames: string[],
  condition: Value.ColumnLikeValue
): Promise<Value.TableValue> => {
  validateRenderJoinedTableParams(
    sourceTables,
    sourceTableTypes,
    targetColumnNames
  );
  return Value.GeneratorTable.fromNamedColumns((start, end) => {
    const genP = condition.getData().then(async (conditionData) =>
      renderJoinedColumns(
        sourceTables.map((table) => getInstanceof(table, Value.Table)),
        conditionData
      )
    );
    return slice(fromGeneratorPromise(genP), start, end);
  }, targetColumnNames);
};
