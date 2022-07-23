/* eslint-disable no-await-in-loop */
import { getDefined } from '@decipad/utils';
import { Context, inferExpression } from '../infer';
import { AST } from '../parser';
import { Type } from '../type';

const inferTieredDef = async (
  ctx: Context,
  def: AST.TieredDef
): Promise<Type> => {
  const [condition, result] = def.args;
  const tierType = (await inferExpression(ctx, condition)).isScalar('number');
  if (tierType.errorCause) {
    return tierType;
  }
  return inferExpression(ctx, result);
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
    const tierDefType = (await inferTieredDef(ctx, matchDef)).isScalar(
      'number'
    );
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
