import { Type } from '../type';
import { enumerate } from '../utils';
import { IndexNames } from './common';

export const dimensionForProduct = (
  indexNames: IndexNames,
  whichToReduce: boolean[]
) => indexNames.find((name, index) => name != null && whichToReduce[index]);

export const removeDimensionName = (indexNames: IndexNames, dim: string) =>
  indexNames.map((x) => (x === dim ? null : x));

const isColumn = (arg: Type) => arg.cellType != null;

/** Get all the indices in this column */
const getIndexNames = (t: Type): IndexNames => {
  if (t.cellType) {
    return [t.indexedBy, ...getIndexNames(t.cellType)];
  } else {
    return [];
  }
};

const findCommonIndexBetweenArguments = (
  argIndices: IndexNames[],
  highCardinality: boolean[]
) => {
  const seen = new Set();

  for (const [index, arg] of enumerate(argIndices)) {
    if (!highCardinality[index]) continue;

    for (const indexName of arg) {
      if (seen != null && seen.has(indexName)) {
        return indexName;
      }
      seen.add(indexName);
    }
  }

  return null;
};

const findAnyIndex = (argIndices: IndexNames[], highCardinality: boolean[]) => {
  for (const [index, arg] of enumerate(argIndices)) {
    if (!highCardinality[index]) continue;

    for (const indexName of arg) {
      if (indexName != null) return indexName;
    }
  }
  return null;
};

/**
 * Given a call with higher-dimension arguments, which dimension are we going
 * through first?
 *
 * This is based on indices, and on whether the function we're calling has
 * lower-dimension arguments than the arguments we have for it.
 *
 * Does not find all the reductions -- once this reduction is eliminated
 * (below in the recursion stack), further calls to getReductionPlan will find
 * where to reduce next.
 */
export const getReductionPlan = (
  args: Type[],
  wantedCardinalities: number[]
): [indexName: string | null, whichToReduce: boolean[]] => {
  /** Given an arg index, does it have more dimensions than wantedCardinalities? */
  const highCardinality = args.map(
    (arg, i) => isColumn(arg) && arg.cardinality > wantedCardinalities[i]
  );

  const argIndices = args.map(getIndexNames);
  const commonIndex = findCommonIndexBetweenArguments(
    argIndices,
    highCardinality
  );
  if (commonIndex) {
    return [
      commonIndex,
      argIndices.map(
        (indices, i) => indices.includes(commonIndex) && highCardinality[i]
      ),
    ];
  }

  // Expand dims when any named index is spotted
  const namedIndex = findAnyIndex(argIndices, highCardinality);
  if (namedIndex) {
    return [
      commonIndex,
      argIndices.map(
        (indexName, i) => indexName.includes(namedIndex) && highCardinality[i]
      ),
    ];
  }

  return [
    null,
    args.map(
      (arg, i) => isColumn(arg) && arg.cardinality > wantedCardinalities[i]
    ),
  ];
};
