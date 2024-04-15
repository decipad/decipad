// eslint-disable-next-line no-restricted-imports
import type { AST, ContextUtils, Value } from '@decipad/language-types';
import { zip, getDefined } from '@decipad/utils';
import type {
  StackNamespaceJoiner,
  StackNamespaceSplitter,
  Stack,
} from './stack';
import { createStack } from './stack';
import { ExpressionCache } from '../expression-cache';
import type {
  TScopedContext,
  TScopedRealm,
  TScopedInferContext,
} from './types';
import { simpleExpressionEvaluate } from '../interpreter/simpleExpressionEvaluate';
import { functionCallValue } from '../interpreter/functionCallValue';
import { internalInferFunction } from '../infer/functions';

export class ScopedRealm implements TScopedRealm {
  private parent?: TScopedRealm;

  stack: Stack<Value.Value>;
  previousRow: Map<string | symbol, Value.Value> | undefined = undefined;
  inferContext: TScopedContext;
  statementId?: string;
  expressionCache: ExpressionCache<Value.Value>;

  withPush(): TScopedRealm;
  clearCacheForSymbols(symbols: string[]): void;

  constructor(parent?: TScopedRealm, inferContext: TScopedInferContext) {
    this.parent = parent;
    this.inferContext = inferContext;
    this.expressionCache = new ExpressionCache<Value.Value>(
      this.parent?.expressionCache
    );
    this.stack = createStack<Value.Value>(
      undefined,
      tableItemsToTable,
      tableToTableItems
    );
  }

  get externalData() {
    return this.inferContext.externalData;
  }

  maybeGetTypeAt(node: AST.Node) {
    return node.inferredType;
  }

  getTypeAt(node: AST.Node) {
    return getDefined(
      this.maybeGetTypeAt(node),
      `Could not find type for ${node.type}`
    );
  }

  withPush(): TScopedRealm {
    return new ScopedRealm(this, this.inferContext.withPush());
  }

  get utils(): ContextUtils {
    return {
      ...this.inferContext.utils,
      simpleExpressionEvaluate: async (s: AST.Statement) =>
        simpleExpressionEvaluate(this, s),
      retrieveVariableValueByGlobalVariableName: (varName) =>
        this.stack.get(varName),
      callValue: async (body, argNames, args) =>
        functionCallValue(this, body, argNames, args),
      callFunctor: async (...args) => internalInferFunction(this, ...args),
    };
  }
}

const tableItemsToTable: StackNamespaceJoiner<Value.Value> = (tableItems) => {
  for (const v of tableItems.values()) {
    if (!Value.isColumnLike(v)) throw new Error('expected column-like');
  }
  return Value.Table.fromMapping(
    tableItems as Map<string, Value.ColumnLikeValue>
  );
};

const tableToTableItems: StackNamespaceSplitter<Value.Value> = (table) => {
  if (table instanceof Value.Table) {
    return zip(table.columnNames, table.columns);
  }
  return undefined;
};
