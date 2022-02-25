import type { AST, Context, SerializedType, Type } from '..';
import { Realm, Value } from '../interpreter';
import { OneResult } from '../interpreter/interpreter-types';

import { directives } from './directives';
import * as expand from './expand';

const getDirective = (directiveName: string, argCount: number) => {
  const directive = directives[directiveName];
  if (directive == null) {
    throw new Error(`panic: could not find directive ${directiveName}`);
  }
  if (directive.argCount !== argCount) {
    throw new Error(
      `panic: incorrect number of arguments for directive ${directiveName}`
    );
  }
  return directive;
};

export const expandDirectiveToType = (
  root: AST.Expression,
  ctx: Context,
  name: string,
  args: AST.Node[],
  previousType?: SerializedType
): Promise<Type> =>
  expand.getType(
    root,
    ctx,
    getDirective(name, args.length).getType,
    args,
    previousType
  );

export const expandDirectiveToValue = (
  root: AST.Expression,
  realm: Realm,
  name: string,
  args: AST.Node[],
  previous?: OneResult
): Promise<Value> =>
  expand.getValue(
    root,
    realm,
    getDirective(name, args.length).getValue,
    args,
    previous
  );
