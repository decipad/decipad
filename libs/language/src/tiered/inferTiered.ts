/* eslint-disable no-await-in-loop */
import { Context, inferExpression } from '../infer';
import { AST } from '../parser';
import { Type } from '../type';
import { getIdentifierString } from '../utils';

export const predicateSymbols = new Set(['rest', 'max', 'min']);

const isPredicate = (exp: AST.Expression): boolean => {
  if (exp.type === 'ref') {
    return predicateSymbols.has(getIdentifierString(exp));
  }
  return false;
};

const inferTieredDef = async (
  initialType: Type,
  ctx: Context,
  def: AST.TieredDef
): Promise<Type> => {
  return ctx.stack.withPush(async () => {
    ctx.stack.set('tier', initialType);
    ctx.stack.set('slice', initialType);
    // linkToAST(ctx, def);

    const [condition, result] = def.args;
    let conditionType: Type | undefined;
    if (!isPredicate(condition)) {
      conditionType = (await inferExpression(ctx, condition))
        .isScalar('number')
        .sameAs(initialType);
    }
    const resultType = await inferExpression(ctx, result);
    if (conditionType?.errorCause) {
      console.log('condition type errored', conditionType.errorCause);
      return conditionType;
    }
    return resultType;
  });
};

export const inferTiered = async (
  ctx: Context,
  node: AST.Tiered
): Promise<Type> => {
  const [initial, ...tieredDefs] = node.args;
  const argType = (await inferExpression(ctx, initial)).isScalar('number');

  return (
    await Promise.all(
      tieredDefs.map((def) => inferTieredDef(argType, ctx, def))
    )
  ).reduce((type, other) => type.sameAs(other));
};
