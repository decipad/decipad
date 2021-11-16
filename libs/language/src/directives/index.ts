import { getDefined } from '@decipad/utils';

import type { AST, Context, Type } from '..';
import { evaluate, Realm, Value } from '../interpreter';
import { inferExpression } from '../infer';
import { isExpression } from '../utils';

import { directives } from './directives';
import type { GetTypeCtx, GetValueCtx } from './types';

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
  ctx: Context,
  name: string,
  args: AST.Node[]
): Promise<Type> => {
  const directive = getDirective(name, args.length);

  const directiveContext: GetTypeCtx = {
    infer(exp) {
      if (!isExpression(exp)) {
        throw new Error(`panic: expected expression, got ${exp.type}`);
      }
      return inferExpression(ctx, exp);
    },
  };

  return directive.getType(directiveContext, ...args);
};

export const expandDirectiveToValue = (
  realm: Realm,
  name: string,
  args: AST.Node[]
): Promise<Value> => {
  const directive = getDirective(name, args.length);

  const directiveContext: GetValueCtx = {
    evaluate(exp) {
      if (!isExpression(exp)) {
        throw new Error(`panic: expected expression, got ${exp.type}`);
      }
      return evaluate(realm, exp);
    },
    async getNodeType(node) {
      return getDefined(
        realm.inferContext.nodeTypes.get(node),
        `panic: Could not find node type for ${node.type}`
      );
    },
  };

  return directive.getValue(directiveContext, ...args);
};
