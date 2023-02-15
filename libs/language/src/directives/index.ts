import type { AST, Context, Type } from '..';
import type { Realm } from '../interpreter';
import type { Value } from '../value';

import { directives } from './directives';

export const expandDirectiveToType = (
  ctx: Context,
  root: AST.AnyDirective
): Promise<Type> => directives[root.args[0]].getType(ctx, root);

export const expandDirectiveToValue = (
  realm: Realm,
  root: AST.AnyDirective
): Promise<Value> => directives[root.args[0]].getValue(realm, root);
