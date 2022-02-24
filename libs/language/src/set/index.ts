import { getDefined } from '@decipad/utils';
import { AST, Column, Context } from '..';
import { inferExpression } from '../infer';
import { evaluate, Realm } from '../interpreter';
import { build as t, InferError, Type } from '../type';
import { getIdentifierString, getInstanceof } from '../utils';

export const inferSet = async (
  ctx: Context,
  setStatement: AST.Set
): Promise<Type> => {
  const [nameExp, contentsExp] = setStatement.args;

  const name = getIdentifierString(nameExp);
  const contents = await inferExpression(ctx, contentsExp);

  const theSet = contents
    .isColumn()
    .reduced()
    .isPrimitive()
    .mapType((setCell) => {
      if (contents.columnSize === 'unknown') {
        return t.impossible('Expected column with known length');
      }
      if (ctx.stack.has(name)) {
        return t.impossible(InferError.duplicatedName(name));
      }
      return t.column(setCell, getDefined(contents.columnSize), name);
    });

  ctx.stack.set(name, theSet);
  return theSet;
};

export const evaluateSet = async (
  realm: Realm,
  setStatement: AST.Set
): Promise<Column> => {
  const [nameExp, contentsExp] = setStatement.args;

  const name = getIdentifierString(nameExp);
  const contents = await evaluate(realm, contentsExp);

  const theSet = getInstanceof(contents, Column);

  realm.stack.set(name, theSet);
  return theSet;
};
