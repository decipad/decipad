import { from, zip, unzip, first } from '@decipad/generator-utils';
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
  throw new Error(`Unexpected result type: ${typeof result}`);
};

const valueToGen = async (
  value: Value.Value
): Promise<AsyncGenerator<Result.OneResult>> => {
  return toGen(await value.getData());
};

const renderJoinedColumns = async (
  sourceTables: Value.Table[],
  sourceTableTypes: Type[],
  conditions: Value.ColumnLikeValue
): Promise<AsyncGenerator<Result.OneResult>[]> => {
  validateRenderJoinedTableParams(sourceTables, sourceTableTypes);
  if (sourceTables.length === 0) {
    return [];
  }
  const lastTable = sourceTables[sourceTables.length - 1];
  const restColumns = await Promise.all(
    await renderJoinedColumns(
      sourceTables.slice(0, -1),
      sourceTableTypes.slice(0, -1),
      conditions
    )
  );
  const totalColumnCount = lastTable.columnNames.length + restColumns.length;
  const restColumnsGens: AsyncGenerator<Result.OneResult>[] = await Promise.all(
    restColumns
  );
  const zippedRest = await zip(...restColumnsGens);
  const firstRowItResult: IteratorResult<Result.OneResult[]> =
    await zippedRest.next();
  if (firstRowItResult.done) {
    return []; // TODO: WAT?
  }
  const firstRow = firstRowItResult.value;

  const lastTableColumns = await valueToGen(lastTable);
  const lastTableRows = zip(lastTableColumns);
  const rowTandemGen = async function* rowTandemGen() {
    for await (const row of lastTableRows) {
      yield [...firstRow, ...row];
    }
  };

  return first(unzip(rowTandemGen(), totalColumnCount));
};
export const joinedTable = async (
  sourceTables: Value.Value[],
  sourceTableTypes: Type[],
  targetColumnNames: string[],
  condition: Value.ColumnLikeValue
): Promise<Value.Table> => {
  validateRenderJoinedTableParams(
    sourceTables,
    sourceTableTypes,
    targetColumnNames
  );
  const columns = await joinedColumns(
    sourceTables.map((table) => getInstanceof(table, Value.Table)),
    sourceTableTypes,
    condition
  );
  if (columns.length !== targetColumnNames.length) {
    throw new Error(
      'joinedTable: Mismatch between resulting columns and targetColumnNames'
    );
  }
  return Value.Table.fromNamedColumns(columns, targetColumnNames);
};
