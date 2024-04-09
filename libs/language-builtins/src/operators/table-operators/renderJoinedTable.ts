/* eslint-disable no-await-in-loop */
import {
  from,
  slice,
  fromGeneratorPromise,
  queuedGen,
  all,
  zip,
} from '@decipad/generator-utils';
// eslint-disable-next-line no-restricted-imports
import type { Result, Type } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';
import { getInstanceof } from '@decipad/utils';
import type { OneResult } from 'libs/language-types/src/Result';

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

  const { push: finalPush, gen, end } = queuedGen<Result.OneResult[]>();
  const push = async (v: OneResult[]) => {
    console.warn(`push (${indent})`, v);
    return finalPush(v);
  };

  (async () => {
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const condition = await conditionsGen.next();
      if (condition.done) {
        break;
      }

      const conditionValue = condition.value;
      console.log(`condition (${indent})`, conditionValue);

      const row = await firstTableRows.next();
      if (row.done) {
        break;
      }

      const isFinalCondition = restTables.length === 0;
      if (typeof conditionValue === 'boolean' && !conditionValue) {
        console.log(`skipping row (${indent})`, row.value);
        continue;
      }

      if (isFinalCondition) {
        push(await all(toGen(row.value)));
        continue;
      }

      const restColumnsGen = await renderJoinedColumns(
        restTables,
        condition.value,
        indent + 1
      );

      for await (const restRow of restColumnsGen) {
        console.log(`restRow (${indent})`, restRow);
        push([...(await all(toGen(row.value))), ...restRow]);
      }
    }
    end();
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
  validateRenderJoinedTableParams(sourceTables, sourceTableTypes);
  return Value.GeneratorTable.fromNamedColumns((start = 0, end = Infinity) => {
    const genP = condition.getData().then(async (conditionData) => {
      console.log('---------------------');
      return renderJoinedColumns(
        sourceTables.map((table) => getInstanceof(table, Value.Table)),
        conditionData
      );
    });
    return slice(fromGeneratorPromise(genP), start, end);
  }, targetColumnNames);
};
