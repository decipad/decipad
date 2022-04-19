import { OneResult } from '@decipad/language';
import Fraction, { FractionLike } from '@decipad/fraction';

type AggregationFunction = (column: OneResult[]) => Promise<OneResult>;

export type ColumnDecorationFunctionName =
  | 'sum'
  | 'avg'
  | 'max'
  | 'min'
  | 'med';

type AnyObject = Record<string, unknown>;

const isFractionLike = (f: unknown): f is FractionLike => {
  return (
    Object.hasOwn(f as AnyObject, 'n') &&
    Object.hasOwn(f as AnyObject, 'd') &&
    Object.hasOwn(f as AnyObject, 's')
  );
};

const toFraction = (f: FractionLike): Fraction => {
  return new Fraction(f);
};

const sum: AggregationFunction = async (column) => {
  return column.reduce<Fraction>((acc, cell: OneResult) => {
    if (isFractionLike(cell)) {
      return acc.add(toFraction(cell));
    }
    return acc;
  }, new Fraction(0));
};

const avg: AggregationFunction = async (column) => {
  const a = (await sum(column)) as Fraction;
  return a.div(column.length);
};

const max: AggregationFunction = async (column) => {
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

const min: AggregationFunction = async (column) => {
  return column.reduce<Fraction | undefined>((localMin, cell: OneResult) => {
    if (isFractionLike(cell)) {
      const f = toFraction(cell);
      if (localMin === undefined || cell.compare(f) < 0) {
        return cell;
      }
    }
    return localMin;
  }, undefined) as Fraction;
};

const med: AggregationFunction = async (column) => {
  const medianLocation1 = Math.floor(column.length / 2);
  const medianLocation2 = Math.ceil(column.length / 2);
  return toFraction(
    (column[medianLocation1] as Fraction) || new Fraction(0)
  ).add(toFraction((column[medianLocation2] as Fraction) || new Fraction(0)));
};

export const columnDecorationFunctions = {
  sum,
  avg,
  max,
  min,
  med,
};
