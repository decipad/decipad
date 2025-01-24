import { getAggregationById } from '@decipad/language-aggregations';

const maybeAggregateExpression = (
  expr: string,
  aggregationId: string | undefined
): string => {
  if (!aggregationId) {
    return expr;
  }
  const aggregation = getAggregationById(aggregationId);
  if (!aggregation) {
    return expr;
  }
  return aggregation.expression(expr, {
    sum: `sum(${expr})`,
  });
};

export const aggregationExpression = (
  columnExpression: string | undefined,
  aggregationName: string | undefined,
  rounding: string | undefined
): string | undefined => {
  if (!aggregationName || !columnExpression) {
    return undefined;
  } else {
    const roundedColumnExpression = rounding
      ? `round(${columnExpression}, ${rounding})`
      : columnExpression;

    return maybeAggregateExpression(roundedColumnExpression, aggregationName);
  }
};
