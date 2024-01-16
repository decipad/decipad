// eslint-disable-next-line no-restricted-imports
import { AST, RuntimeError } from '@decipad/language-types';
import { Realm } from '../interpreter';
import { isDeciNumberInput } from '@decipad/number';

export const evaluateRefLogic = async (
  realm: Realm,
  name: string
): Promise<AST.NodeLogicValue> => {
  const type = realm.inferContext.stack.get(name);
  // console.log('type', type);
  if (!type) {
    return {
      type: 'ref',
      value: realm.logicVar(name),
    };
  }
  // console.log('type2', type);
  if (type && type.type !== 'number') {
    throw new RuntimeError(
      `cannot solve for ${name} because it's not a number`
    );
  }
  // console.log('type3', type);
  const value = realm.stack.get(name);
  if (!value) {
    throw new RuntimeError(`unexpected missing value for ${name}`);
  }
  const data = await value.getData();
  if (isDeciNumberInput(data)) {
    return {
      type: 'value',
      value: data,
    };
  }
  throw new RuntimeError(`unexpected missing value for ${name}`);
};
