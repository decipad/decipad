import { capitalize } from 'lodash';
import { AggregationColumnResult } from '../types';

export const aggregationColumnName = (
  sourceColumnName: string,
  result: AggregationColumnResult
): string => {
  const roundingSuffix = result.rounding != null ? 'Rounded' : '';
  const aggSuffix =
    result.aggregationType != null
      ? `By${capitalize(result.aggregationType)}`
      : '';
  return `${sourceColumnName}${roundingSuffix}${aggSuffix}`;
};
