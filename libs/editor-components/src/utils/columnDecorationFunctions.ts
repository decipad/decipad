import { OneResult } from '@decipad/language';
import Fraction, { FractionLike } from '@decipad/fraction';

export type ColumnDecorationFunctionName = 'sum' | 'avg' | 'max' | 'min';

type AsyncResult = () => Promise<OneResult | undefined>;

type ColumnDecorationFunction = (column: OneResult[]) => AsyncResult;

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

const sum: ColumnDecorationFunction =
  (column) => async (): Promise<Fraction> => {
    return column.reduce<Fraction>((acc, cell: OneResult) => {
      if (isFractionLike(cell)) {
        return acc.add(toFraction(cell));
      }
      return acc;
    }, new Fraction(0));
  };

const avg: ColumnDecorationFunction = (column) => async () => {
  const a = (await sum(column)()) as Fraction;
  return a.div(column.length);
};

const max: ColumnDecorationFunction =
  (column) => async (): Promise<Fraction | undefined> => {
    return column.reduce<Fraction | undefined>((localMax, cell: OneResult) => {
      if (isFractionLike(cell)) {
        const f = toFraction(cell);
        if (localMax === undefined || f.compare(localMax) > 0) {
          return cell;
        }
      }
      return localMax;
    }, undefined);
  };

const min: ColumnDecorationFunction =
  (column) => async (): Promise<Fraction | undefined> => {
    return column.reduce<Fraction | undefined>((localMin, cell: OneResult) => {
      if (isFractionLike(cell)) {
        const f = toFraction(cell);
        if (localMin === undefined || cell.compare(f) < 0) {
          return cell;
        }
      }
      return localMin;
    }, undefined);
  };

export const columnDecorationFunctions: Record<
  ColumnDecorationFunctionName,
  ColumnDecorationFunction
> = {
  sum,
  avg,
  max,
  min,
};
