import { produce } from 'immer';
import { equalOrUnknown } from '../utils';
import { Type } from '../type';

export type IndexNames = (string | null)[];

export const arrayOfOnes = (length: number) => Array.from({ length }, () => 1);

export const getCardinality = (type: Type): number => {
  if (type.cellType != null) {
    return 1 + getCardinality(type.cellType);
  } else {
    return 1;
  }
};

export const validateCardinalities = (
  args: Type[],
  expectedCardinalities: number[]
) => args.every((arg, i) => getCardinality(arg) >= expectedCardinalities[i]);

export const compareDimensions = (a: Type, b: Type) => {
  if (a.columnSize != null && b.columnSize != null) {
    return equalOrUnknown(a.columnSize, b.columnSize);
  }

  return false;
};

export const linearizeType = (type: Type): Type[] =>
  type.cellType ? [type, ...linearizeType(type.cellType)] : [type];

export const deLinearizeType = async (types: Type[]): Promise<Type> => {
  const [initialType, ...rest] = types;
  return (await Type.combine(initialType, ...rest)).mapType(async () => {
    if (types.length === 1) {
      return initialType;
    }
    const delinearized = await deLinearizeType(rest);
    return produce(types[0], (type) => {
      type.cellType = delinearized;
    });
  });
};

export const chooseFirst = <T>(indexOnTop: number, items: T[]): T[] => [
  items[indexOnTop],
  ...items.filter((_, i) => i !== indexOnTop),
];
