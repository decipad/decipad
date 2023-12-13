import type { Type } from './Type/Type';
import type { Value, AST } from '@decipad/language-types';

export interface ContextUtils {
  retrieveIndexByName: (indexName: string) => Type | null;
  retrieveVariableTypeByGlobalVariableName: (varName: string) => Type | null;
  retrieveVariableValueByGlobalVariableName: (
    varName: string
  ) => Value.Value | null;
  simpleExpressionEvaluate: (s: AST.Statement) => Promise<Value.Value>;
}
