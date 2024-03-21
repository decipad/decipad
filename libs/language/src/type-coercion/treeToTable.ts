import { getDefined } from '@decipad/utils';
// eslint-disable-next-line no-restricted-imports
import {
  Result,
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

const concatenateColumns = async (
  col1: Result.OneResult[] | undefined,
  col2: Result.OneResult[] | undefined
): Promise<Result.OneResult[]> => {
  if (!col1 && !col2) {
    return [];
  }
  if (!col1) {
    return getDefined(col2);
  }
  if (!col2) {
    return col1;
  }
  return col1.concat(col2);
};

const concatenateColumnsArray = async (
  cols1: Result.OneResult[][],
  cols2: Result.OneResult[][]
): Promise<Result.OneResult[][]> => {
  const maxIndex = Math.max(cols1.length, cols2.length);
  const cols: Result.OneResult[][] = [];
  for (let colIndex = 0; colIndex < maxIndex; colIndex++) {
    // eslint-disable-next-line no-await-in-loop
    const resultingCol = await concatenateColumns(
      cols1[colIndex],
      cols2[colIndex]
    );
    cols.push(resultingCol);
  }
  return cols;
};

const internalTreeValueToColumns = (tree: Value.Tree): Result.OneResult[][] => {
  return [[tree.root], ...tree.children.map(internalTreeValueToColumns)];
};

const treeToTableValue = async (
  _realm: Realm,
  sourceType: Type,
  sourceValue: Value.Value
): Promise<Value.Table> => {
  if (!Value.isTreeValue(sourceValue)) {
    throw new RuntimeError('Expected tree');
  }
  let columns: Result.OneResult[][] = [];
  for (const child of sourceValue.children) {
    // eslint-disable-next-line no-await-in-loop
    columns = await concatenateColumnsArray(
      columns,
      internalTreeValueToColumns(child)
    );
  }

  return Value.Table.fromNamedColumns(
    columns.map((col) =>
      Value.Column.fromValues(
        col.map((cell) => Value.fromJS(cell as Value.FromJSArg))
      )
    ),
    getDefined(sourceType.columnNames)
  );
};

export const treeToTable = {
  type: treeToTableType,
  value: treeToTableValue,
};
