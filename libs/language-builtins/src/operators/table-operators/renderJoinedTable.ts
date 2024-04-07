import { from } from '@decipad/generator-utils';
// eslint-disable-next-line no-restricted-imports
import type { Result, Type } from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { Value } from '@decipad/language-types';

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
  sourceTables: Value.Value[],
  sourceTableTypes: Type[],
  conditions: Value.ColumnLikeValue
): Promise<Value.ColumnLikeValue[]> => {
  validateRenderJoinedTableParams(sourceTables, sourceTableTypes);
};

export const renderJoinedTable = async (
  sourceTables: Value.Value[],
  sourceTableTypes: Type[],
  targetColumnNames: string[],
  condition: Value.ColumnLikeValue
): Promise<Value.Table> => {
  const columns = await renderJoinedColumns(
    sourceTables,
    sourceTableTypes,
    condition
  );
  return Value.Table.fromNamedColumns(columns, targetColumnNames);
};
