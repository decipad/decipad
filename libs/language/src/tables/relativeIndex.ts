import { evaluate, Realm } from '../interpreter';
import { AST } from '../parser';
import { getOfType } from '../utils';
import { fromJS, Table, Value } from '../value';

export async function evaluateRelativeIndex(
  realm: Realm,
  node: AST.FunctionCall
): Promise<Value> {
  const funcArgs = getOfType('argument-list', node.args[1]).args;
  const columnRef = funcArgs[0];
  if (columnRef.type !== 'ref') {
    // TODO do this properly
    throw new Error('You can only relative index into a column.');
  }
  // Check that args[1] is a number
  const offsetDeciNumber = await evaluate(realm, funcArgs[1]);
  const offset = offsetDeciNumber.getData().valueOf() as number;

  // Get the table object
  if (!realm.columnAssignContext) {
    throw new Error('Relative index can only be used inside a table.');
  }
  const tableName = realm.columnAssignContext.tableName;
  const table = realm.stack.get(tableName) as any as Table;

  const columnName = columnRef.args[0];
  try {
    const column = table.getColumn(columnName);
    const offsetIndex = realm.columnAssignContext.index + offset;
    const val =
      offsetIndex < 0 || offsetIndex > column.rowCount - 1
        ? fromJS(0)
        : column.atIndex(offsetIndex) || fromJS(0);

    return val;
  } catch (e) {
    // Return early if we're not referencing current column
    if (columnName !== realm.columnAssignContext.columnName) {
      console.log('not the current column');
      return fromJS(0);
    }

    // if no previous then slam static values into previous
    if (realm.previousValues.length === 0) {
      realm.previousValues = realm.columnAssignContext.staticValues.slice(
        0,
        Math.abs(offset)
      );
    }
    // use previous
    const previousValuesOffset = realm.previousValues.length + offset;
    const value = realm.previousValues[previousValuesOffset];
    realm.previousValues.push(value);
    return value;
  }
}
