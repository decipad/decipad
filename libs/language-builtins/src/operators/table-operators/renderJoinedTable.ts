// eslint-disable-next-line no-restricted-imports
import type { Type } from '@decipad/language-types';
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

const renderJoinedColumns = (
  sourceTables: Value.Value[],
  sourceTableTypes: Type[],
  condition: Value.ColumnLikeValue
): Value.ColumnLikeValue[] => {
  validateRenderJoinedTableParams(sourceTables, sourceTableTypes);
  const level = sourceTables.length;
  if (level > 1) {
    renderJoinedColumns(
      sourceTables.slice(1),
      sourceTableTypes.slice(1),
      condition
    );
  }
};

export const renderJoinedTable = (
  sourceTables: Value.Value[],
  sourceTableTypes: Type[],
  targetColumnNames: string[],
  condition: Value.ColumnLikeValue
): Value.Table => {
  const columns = renderJoinedColumns(
    sourceTables,
    sourceTableTypes,
    condition
  );
  return Value.Table.fromNamedColumns(columns, targetColumnNames);
};
