// eslint-disable-next-line no-restricted-imports
import { ContextUtils, AST, Value, Type } from '@decipad/language-types';

export type BuiltinContextUtils = ContextUtils & {
  callBuiltinFunctor: (
    ...params:
      | [ContextUtils, string, Type[]]
      | [ContextUtils, string, Type[], AST.Expression[]]
  ) => Promise<Type>;
  callBuiltin: (
    ctx: BuiltinContextUtils,
    funcName: string,
    argsBeforeConvert: Value.Value[],
    argTypes: Type[],
    returnType: Type
  ) => Promise<Value.Value>;
};
