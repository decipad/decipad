import { getDefined } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import {
  RuntimeError,
  Type,
  Value,
  buildType as t,
} from '@decipad/language-types';
import { type Realm } from '../interpreter';

const treeToTableType = (_realm: Realm, source: Type): Type => {
  const columnTypes = getDefined(source.tree);
  const columnNames = getDefined(source.columnNames);
  return t.table({
    indexName: columnNames[0],
    columnNames,
    columnTypes,
  });
};

const treeToTableValue = (
  realm: Realm,
  sourceType: Type,
  sourceValue: Value.Value
): Value.Table => {
  if (!Value.isTreeValue(sourceValue)) {
    throw new RuntimeError('Expected tree');
  }
  const dimensions = getColumnDimensions(realm, sourceType);
  const columnNames = dimensions.map(([name]) => name);
  let columnName = 'Value';
  while (columnNames.includes(columnName)) {
    columnName = `_${columnName}`;
  }

  return Value.Table.fromNamedColumns(
    dimensions.map(([, value]) => value).concat(sourceValue),
    dimensions.map(([name]) => name).concat(columnName)
  );
};

export const treeToTable = {
  type: treeToTableType,
  value: treeToTableValue,
};
