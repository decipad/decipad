import { Value } from '../value';
import type { AST, ExternalDataMap, Context } from '..';
import { ExpressionCache } from '../expression-cache';

// The name "realm" comes from V8.
// It's passed around during interpretation and
// contains a stack of variables and a map of
// function names to AST.FunctionDefinition.
export class Realm {
  functions = new Map<string, AST.FunctionDefinition>();
  previousRow: Map<string | symbol, Value> | null = null;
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

  clearCacheForSymbols(symbols: string[]): void {
    this.expressionCache.clearCacheResultsForSymbols(symbols);
  }

  constructor(context: Context) {
    this.inferContext = context;
  }
}
