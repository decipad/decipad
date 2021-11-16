import type { AST } from '..';
import { isExpression } from '../utils';
import { evaluate, Realm } from '../interpreter';
import { inferExpression, makeContext } from '../infer';

import { GetTypeCtx, GetValueCtx, Directive } from './types';

export const testGetValue = async (
  getValue: Directive['getValue'],
  ...args: AST.Node[]
) => {
  const ctx = makeContext();
  const realm = new Realm(ctx);

  // Preload passed arguments into ctx.nodeTypes
  for (const passedArg of args) {
    if (isExpression(passedArg)) {
      // eslint-disable-next-line no-await-in-loop
      await inferExpression(ctx, passedArg);
    }
  }

  const testCtx: GetValueCtx = {
    getNodeType: (node) => inferExpression(ctx, node as AST.Expression),
    evaluate: (node) => evaluate(realm, node as AST.Expression),
  };

  return getValue(testCtx, ...args);
};

export const testGetType = (
  getType: Directive['getType'],
  ...args: AST.Node[]
) => {
  const ctx = makeContext();
  const testCtx: GetTypeCtx = {
    infer: (node) => inferExpression(ctx, node as AST.Expression),
  };

  return getType(testCtx, ...args);
};
