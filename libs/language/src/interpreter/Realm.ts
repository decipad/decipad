import { zip } from '@decipad/utils';
import { isColumnLike, ColumnLike, Table, Value } from '../value';
import type { AST, ExternalDataMap, Context } from '..';
import { Stack, StackNamespaceJoiner, StackNamespaceSplitter } from '../stack';
import { getDefined } from '../utils';

// The name "realm" comes from V8.
// It's passed around during interpretation and
// contains a stack of variables and a map of
// function names to AST.FunctionDefinition.
export class Realm {
  stack = new Stack<Value>(undefined, tableItemsToTable, tableToTableItems);
  functions = new Map<string, AST.FunctionDefinition>();
  previousValue: Value | null = null;
  inferContext: Context;
  previousStatementValue?: Value;
  statementId?: string;
  prettyNames: Map<string, string>;
  prettyNamesToIds: Map<string, string>;

  get externalData() {
    return this.inferContext.externalData;
  }
  set externalData(value: ExternalDataMap) {
    this.inferContext.externalData = value;
  }

  maybeGetTypeAt(node: AST.Node) {
    return this.inferContext.nodeTypes.get(node);
  }

  getTypeAt(node: AST.Node) {
    return getDefined(
      this.maybeGetTypeAt(node),
      `Could not find type for ${node.type}`
    );
  }

  constructor(context: Context) {
    this.inferContext = context;
    this.prettyNames = new Map<string, string>();
    this.prettyNamesToIds = new Map<string, string>();
  }
}

const tableItemsToTable: StackNamespaceJoiner<Value> = (tableItems) => {
  for (const v of tableItems.values()) {
    if (!isColumnLike(v)) throw new Error('expected column-like');
  }
  return Table.fromMapping(tableItems as Map<string, ColumnLike>);
};

const tableToTableItems: StackNamespaceSplitter<Value> = (table) => {
  if (table instanceof Table) {
    return zip(table.columnNames, table.columns);
  }
  return undefined;
};
