import { OneResult } from '@decipad/language';
import Fraction, { isFractionLike, toFraction } from '@decipad/fraction';

type AggregationFunction<R = OneResult> = (column: OneResult[]) => R;

export type ColumnDecorationFunctionName =
  | 'sum'
  | 'avg'
  | 'max'
  | 'min'
  | 'med'
  | 'uniq';

const sum: AggregationFunction = (column) => {
  return column.reduce<Fraction>((acc, cell: OneResult) => {
    if (isFractionLike(cell)) {
      return acc.add(toFraction(cell));
    }
    return acc;
  }, new Fraction(0));
};

const avg: AggregationFunction = (column) => {
  const a = sum(column) as Fraction;
  return a.div(column.length);
};

const max: AggregationFunction = (column) => {
  return column.reduce<Fraction | undefined>((localMax, cell: OneResult) => {
    if (isFractionLike(cell)) {
      const f = toFraction(cell);
      if (localMax === undefined || f.compare(localMax) > 0) {
        return cell;
      }
    }
    return localMax;
  }, undefined) as Fraction;
};

const min: AggregationFunction = (column) => {
  return column.reduce<Fraction | undefined>((localMin, cell: OneResult) => {
    if (isFractionLike(cell)) {
      const f = toFraction(cell);
      if (localMin === undefined || f.compare(localMin) < 0) {
        return cell;
      }
    }
    return localMin;
  }, undefined) as Fraction;
};

const med: AggregationFunction = (column) => {
  const midIndex = (column.length - 1) / 2;
  const medianLocation1 = Math.floor(midIndex);
  const medianLocation2 = Math.ceil(midIndex);
  return toFraction((column[medianLocation1] as Fraction) || new Fraction(0))
    .add(toFraction((column[medianLocation2] as Fraction) || new Fraction(0)))
    .div(2);
};

export const columnNumberDecorationFunctions = {
  sum,
  avg,
  max,
  min,
  med,
};
