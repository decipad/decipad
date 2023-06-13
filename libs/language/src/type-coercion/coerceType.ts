import { buildType } from '../type';
import { Type } from '../type/Type';
import { columnToTable } from './columnToTable';
import { TypeCoercionTarget } from './isTypeCoercionTarget';

export const coerceType = async (
  source: Type,
  target: TypeCoercionTarget
): Promise<Type> => {
  if ((await source.isColumn()) && target === 'table') {
    return columnToTable.type(source);
  }
  return buildType.impossible(`Don't know how to convert to ${target}`);
};
