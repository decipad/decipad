// eslint-disable-next-line no-restricted-imports
import { AST, Value } from '@decipad/language-types';
import { Realm } from './Realm';

export const evaluateForce = async (
  realm: Realm,
  node: AST.Force
): Promise<Value.Value> => {};
