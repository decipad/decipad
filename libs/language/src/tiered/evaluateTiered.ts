/* eslint-disable no-await-in-loop */
import FFraction from '@decipad/fraction';
import { evaluate, Realm, Value } from '../interpreter';
import { AST } from '../parser';
import { getInstanceof } from '../utils';

const evaluateTierDef = async (
  realm: Realm,
  def: AST.TieredDef
): Promise<[FFraction, FFraction]> => {
  const [tier, result] = def.args;
  const tierValue = (await evaluate(realm, tier)).getData();
  const tierResult = (await evaluate(realm, result)).getData();

  return [
    getInstanceof(tierValue, FFraction),
    getInstanceof(tierResult, FFraction),
  ];
};

export const evaluateTiered = async (
  realm: Realm,
  node: AST.Tiered
): Promise<Value> => {
  const [initial, ...tierDefs] = node.args;
  const initialNumber = (await evaluate(realm, initial)).getData();
  for (const tierDef of tierDefs) {
    const [tierSize, tierResult] = tierDef.args;
    const tierDefValue = await evaluateTierDef(realm, tierDef);
    if (tierDefValue != null) {
      return tierDefValue;
    }
  }
};
