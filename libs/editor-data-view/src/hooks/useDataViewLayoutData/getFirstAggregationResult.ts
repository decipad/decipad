import { Result } from '@decipad/remote-computer';

export const getFirstAggregationResult = (
  tree: Result.Result<'tree'>
): Result.Result | undefined => {
  if (
    !tree.value.columns.length ||
    tree.value.columns[0].aggregation == null ||
    !tree.type.columnTypes.length
  ) {
    return undefined;
  }
  return {
    type: tree.type.columnTypes[0],
    value: tree.value.columns[0].aggregation,
  } as Result.Result;
};
