/* eslint-disable no-await-in-loop */
import { getDefined } from '@decipad/utils';
import { Context, inferExpression } from '../infer';
import { AST } from '../parser';
import { Type, build as T } from '../type';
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
    const [condition, result] = def.args;
    if (!isPredicate(condition)) {
      const conditionType = (await inferExpression(ctx, condition)).isScalar(
        'number'
      );
      if (conditionType.errorCause) {
        return conditionType;
      }
    }
    return inferExpression(ctx, result);
  });
};

export const inferTiered = async (
  ctx: Context,
  node: AST.Tiered
): Promise<Type> => {
  let resultType: Type | undefined;
  const [initial, ...matchDefs] = node.args;
  const initialType = (await inferExpression(ctx, initial)).isScalar('number');
  if (initialType.errorCause) {
    return initialType;
  }
  for (const matchDef of matchDefs) {
    const tierDefType = (
      await inferTieredDef(initialType, ctx, matchDef)
    ).isScalar('number');
    if (tierDefType.errorCause) {
      return tierDefType;
    }
    if (resultType) {
      resultType = resultType.sameAs(tierDefType);
    } else {
      resultType = tierDefType;
    }
    if (resultType.errorCause) {
      return resultType;
    }
  }
  return getDefined(resultType);
};
