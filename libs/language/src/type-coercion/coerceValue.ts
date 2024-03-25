// eslint-disable-next-line no-restricted-imports
import {
  Type,
  Value,
  RuntimeError,
  serializeType,
} from '@decipad/language-types';
// eslint-disable-next-line no-restricted-imports
import { singular } from '@decipad/language-utils';
import { columnToTable } from './columnToTable';
import { Realm } from '../interpreter';
import { treeToTable } from './treeToTable';

const normalizeTarget = (target: string) => singular(target.toLowerCase());

export const coerceValue = async (
  realm: Realm,
  sourceType: Type,
  sourceValue: Value.Value,
  _target: string
): Promise<Value.Value> => {
  const target = normalizeTarget(_target);
  if (target === 'table') {
    const sourceSerType = serializeType(sourceType);
    if (sourceSerType.kind === 'table') {
      console.log('AAABBBB converting from TABLE');
      return sourceValue;
    }
    if (await sourceType.isColumn()) {
      return columnToTable.value(realm, sourceType, sourceValue);
    }
    if (await sourceType.isTree()) {
      console.log('AAABBBB converting from TREE');
      return treeToTable.value(realm, sourceType, sourceValue);
    }
    throw new RuntimeError(
      `Don't know how to convert non-column or non-tree value to ${target}`
    );
  }
  throw new RuntimeError(`Don't know how to convert value to ${target}`);
};
