/* eslint-disable no-loop-func */
/* eslint-disable no-await-in-loop */
import FFraction, { ZERO } from '@decipad/fraction';
import { getDefined } from '@decipad/utils';
import { automapValues } from '../dimtools';
import { evaluate, fromJS, Realm, Value } from '../interpreter';
import { AST } from '../parser';
import { getIdentifierString, getInstanceof, l } from '../utils';
import { predicateSymbols } from './inferTiered';

interface Predicates {
  max?: AST.Expression;
  min?: AST.Expression;
  rest?: AST.Expression;
}

type Tier = [AST.Expression, AST.Expression];

const getPredicate = (exp: AST.Expression): keyof Predicates | undefined => {
  const id = exp.type === 'ref' && getIdentifierString(exp);
  if (id && predicateSymbols.has(id)) {
    return id as keyof Predicates;
  }
  return undefined;
};

const collectTieredDef = (
  def: AST.TieredDef
): [AST.Expression | keyof Predicates, AST.Expression] => {
  const [predicateOrTier, result] = def.args;
  const predicate = getPredicate(predicateOrTier);
  if (predicate) {
    return [predicate, result];
  }
  return [predicateOrTier, result];
};

const evaluateTieredNumber = async (
  realm: Realm,
  argValue: Value,
  tiers: Array<Tier>,
  predicates: Predicates
): Promise<Value> => {
  const initialNumber = getInstanceof(argValue, FFraction);
  // evaluate
  let remaining = initialNumber;
  let acc = ZERO;
  while (remaining.compare(ZERO) > 0) {
    const tier = tiers.shift();
    if (tier) {
      const [tierSizeExp, tierValueExp] = tier;
      const tierSize = getInstanceof(
        (await evaluate(realm, tierSizeExp)).getData(),
        FFraction
      );
      if (tierSize && tierSize.compare(remaining) <= 0) {
        await realm.stack.withPush(async () => {
          const tierSizeValue = fromJS(tierSize);
          realm.stack.set('tier', tierSizeValue);
          realm.stack.set('slice', tierSizeValue);
          remaining = remaining.sub(tierSize);
          const tierResultValue = getInstanceof(
            (await evaluate(realm, tierValueExp)).getData(),
            FFraction
          );
          acc = acc.add(tierResultValue);
        });
      }
    } else {
      const { rest } = predicates;
      if (rest) {
        tiers.push([l(remaining), rest]);
      } else {
        // no rest, we must signal to have finished
        remaining = ZERO;
      }
    }
  }

  if (predicates.min) {
    const min = getInstanceof(
      (await evaluate(realm, predicates.min)).getData(),
      FFraction
    );
    if (min.compare(acc) > 0) {
      acc = min;
    }
  }

  if (predicates.max) {
    const max = getInstanceof(
      (await evaluate(realm, predicates.max)).getData(),
      FFraction
    );
    if (max.compare(acc) < 0) {
      acc = max;
    }
  }

  return fromJS(acc);
};

export const evaluateTiered = async (
  realm: Realm,
  node: AST.Tiered
): Promise<Value> => {
  const [argNode, ...tierDefs] = node.args;
  const argType = getDefined(realm.inferContext.nodeTypes.get(argNode));
  const argValue = await evaluate(realm, argNode);

  const predicates: Predicates = {};
  const tiers: Array<Tier> = [];

  // collect defs
  for (const tierDef of tierDefs) {
    const [predicateOrTierSizeExp, predicateOrTierValueExp] =
      collectTieredDef(tierDef);
    if (typeof predicateOrTierSizeExp === 'string') {
      predicates[predicateOrTierSizeExp] = predicateOrTierValueExp;
    } else {
      tiers.push([predicateOrTierSizeExp, predicateOrTierValueExp]);
    }
  }

  return automapValues([argType], [argValue], ([argValue]) =>
    evaluateTieredNumber(realm, argValue, tiers, predicates)
  );
};
