import { zip } from '@decipad/utils';
import { isColumnLike, ColumnLikeValue, Table, Value } from '../value';
import type { AST, ExternalDataMap, Context } from '..';
import { Stack, StackNamespaceJoiner, StackNamespaceSplitter } from '../stack';
import { getDefined } from '../utils';
import { ExpressionCache } from '../expression-cache';

async function* withPushGen<T>(
  realm: Realm,
  wrapper: () => AsyncGenerator<T>
): AsyncGenerator<T> {
  const parentExpressionCache = realm.expressionCache;
  realm.expressionCache = new ExpressionCache(parentExpressionCache);
  try {
    for await (const v of wrapper()) {
      yield v;
    }
  } finally {
    realm.expressionCache = parentExpressionCache;
  }
}

// The name "realm" comes from V8.
// It's passed around during interpretation and
// contains a stack of variables and a map of
// function names to AST.FunctionDefinition.
export class Realm {
  stack = new Stack<Value>(undefined, tableItemsToTable, tableToTableItems);
  functions = new Map<string, AST.FunctionDefinition>();
  previousRow: ReadonlyMap<string | symbol, Value | undefined> | null = null;
  inferContext: Context;
  previousStatementValue?: Value;
  statementId?: string;
  expressionCache = new ExpressionCache<Value>();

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

  async withPush<T>(wrapper: () => Promise<T>): Promise<T> {
    const parentExpressionCache = this.expressionCache;
    this.expressionCache = new ExpressionCache(parentExpressionCache);
    try {
      return this.stack.withPush(wrapper);
    } finally {
      this.expressionCache = parentExpressionCache;
    }
  }

  withPushGen<T>(wrapper: () => AsyncGenerator<T>): AsyncGenerator<T> {
    return this.stack.withPushGen(() => withPushGen(this, wrapper));
  }

  async withPushCall<T>(wrapper: () => Promise<T>): Promise<T> {
    const parentExpressionCache = this.expressionCache;
    this.expressionCache = new ExpressionCache(parentExpressionCache);
    try {
      return this.stack.withPushCall(wrapper);
    } finally {
      this.expressionCache = parentExpressionCache;
    }
  }

  clearCacheForSymbols(symbols: string[]): void {
    this.expressionCache.clearCacheResultsForSymbols(symbols);
  }

  constructor(context: Context) {
    this.inferContext = context;
  }
}

const tableItemsToTable: StackNamespaceJoiner<Value> = (tableItems) => {
  for (const v of tableItems.values()) {
    if (!isColumnLike(v)) throw new Error('expected column-like');
  }
  return Table.fromMapping(tableItems as Map<string, ColumnLikeValue>);
};

const tableToTableItems: StackNamespaceSplitter<Value> = (table) => {
  if (table instanceof Table) {
    return zip(table.columnNames, table.columns);
  }
  return undefined;
};
