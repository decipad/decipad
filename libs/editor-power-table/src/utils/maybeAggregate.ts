import { Result } from '@decipad/computer';
import aggregations from '../aggregators';
import { AggregationKind } from '../types';

export const maybeAggregate = (
  input: Result.Result<'column'>,
  aggregation: AggregationKind | undefined
): Result.Result | undefined => {
  if (!aggregation) {
    return undefined;
  }
  const aggregator = aggregations[aggregation];
  if (!aggregator) {
    throw new Error(`No aggregator named ${aggregation} found`);
  }
  return aggregator(input);
};
