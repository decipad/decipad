import { getFirstToReduce, IndexNames, someTrue } from './common';

export const dimensionForProduct = (
  indexNames: IndexNames,
  whichToReduce: boolean[]
) => indexNames.find((name, index) => name != null && whichToReduce[index]);

export const removeDimensionName = (indexNames: IndexNames, dim: string) =>
  indexNames.map((x) => (x === dim ? null : x));

/**
 * Given an automapped call, which dimensions are we reducing right now?
 *
 * This is based on index names, and on whether the function we're calling
 * has lower-dimension arguments than the arguments we have for it.
 *
 * Does not find all the reductions -- once this reduction is eliminated
 * (below in the recursion stack), further calls to getReductionPlan will
 * find where to reduce next.
 */
export const getReductionPlan = <Arg extends { cardinality: number }>(
  args: Arg[],
  targetCardinalities: number[],
  indexNames: IndexNames
) => {
  let whichToReduce = args.map(
    (arg, i) => arg.cardinality > targetCardinalities[i]
  );

  if (!someTrue(whichToReduce)) {
    return { whichToReduce, firstToReduce: null };
  }

  const differentDimension = indexNames.find(
    (indexName, index) => indexName != null && whichToReduce[index]
  );

  if (differentDimension) {
    whichToReduce = indexNames.map(
      (indexName, i) => indexName === differentDimension && whichToReduce[i]
    );
  }

  return {
    whichToReduce,
    firstToReduce: getFirstToReduce(whichToReduce, args),
  };
};
