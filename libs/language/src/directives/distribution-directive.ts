import type { AST, Context, Type } from '..';
import { Realm, Value } from '../interpreter';

import type { Directive } from './types';

export const getType = (
  root: AST.Expression,
  ctx: Context,
  getType: Directive['getType'],
  args: AST.Node[]
): Promise<Type> => {
  return Promise.resolve({
    type: '',
  });
};

export const getValue = (
  root: AST.Expression,
  realm: Realm,
  getValue: Directive['getValue'],
  args: AST.Node[]
): Promise<Value> => {
  return getValue(root, directiveContext, args);
};
