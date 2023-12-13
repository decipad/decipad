import type { Type } from './Type/Type';
import type { Value, AST } from '@decipad/language-types';

export type VarGroup = 'global' | 'lexical' | 'function';

export interface ContextUtils {
  retrieveIndexByName: (indexName: string) => Type | null;
  retrieveVariableTypeByGlobalVariableName: (varName: string) => Type | null;
  retrieveVariableValueByGlobalVariableName: (
    varName: string,
    group?: VarGroup
  ) => Value.Value | null;
  simpleExpressionEvaluate: (s: AST.Statement) => Promise<Value.Value>;
}
