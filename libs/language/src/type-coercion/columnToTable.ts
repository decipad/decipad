import { getDefined } from '@decipad/utils';
import { buildType } from '../type';
import { Type } from '../type/Type';
import { RuntimeError, Table, Value, isColumnLike } from '../value';

const columnToTableType = (source: Type): Type => {
  const columnName = 'Value';
  return buildType.table({
    indexName: columnName,
    columnNames: [columnName],
    columnTypes: [getDefined(source.cellType)],
  });
};

const columnToTableValue = (_sourceType: Type, sourceValue: Value): Table => {
  if (!isColumnLike(sourceValue)) {
    throw new RuntimeError('Expected column');
  }
  return Table.fromNamedColumns([sourceValue], ['Value']);
};

export const columnToTable = {
  type: columnToTableType,
  value: columnToTableValue,
};
