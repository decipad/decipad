import type { Type } from '../Type/Type';

export type IndexNames = (string | null)[];

export const arrayOfOnes = (length: number) => Array.from({ length }, () => 1);

export const getCardinality = (type: Type): number => {
  if (type.cellType != null) {
    return 1 + getCardinality(type.cellType);
  } else {
    return 1;
  }
};

export const findFirstValidCardinality = (
  args: Type[],
  expectedCardinalities: Array<number[]>
) =>
  expectedCardinalities.find((expectedCardinality) =>
    args.find((arg, i) => getCardinality(arg) >= expectedCardinality[i])
  );

export const findFirstInValidCardinality = (
  args: Type[],
  expectedCardinalities: Array<number[]>
) =>
  args.find((arg, i) =>
    expectedCardinalities.find(
      (expectedCardinality) => getCardinality(arg) < expectedCardinality[i]
    )
  );
