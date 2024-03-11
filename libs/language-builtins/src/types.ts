// eslint-disable-next-line no-restricted-imports
import { ContextUtils, AST } from '@decipad/language-types';
import { Type } from '../../language-types/src/Type/Type';

export type BuiltinContextUtils = ContextUtils & {
  callBuiltinFunctor: (
    ...params:
      | [ContextUtils, string, Type[]]
      | [ContextUtils, string, Type[], AST.Expression[]]
  ) => Promise<Type>;
};
