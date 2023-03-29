import { evaluate, Realm } from '../interpreter';
import { AST } from '../parser';
import { getOfType } from '../utils';
import { fromJS, Table } from '../value';

export async function evaluateRelativeIndex(
  realm: Realm,
  node: AST.FunctionCall
) {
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

  const column = table.getColumn(columnRef.args[0]);
  const offsetIndex = realm.columnAssignContext.index + offset;
  const val =
    offsetIndex < 0 || offsetIndex > column.rowCount - 1
      ? fromJS(0)
      : column.atIndex(offsetIndex);
  return val;
}
