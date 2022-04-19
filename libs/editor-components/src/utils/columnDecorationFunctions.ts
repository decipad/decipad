import { OneResult } from '@decipad/language';
import Fraction from '@decipad/fraction';

export type ColumnDecorationFunctionName = 'sum' | 'avg' | 'max' | 'min';

type AsyncResult = () => Promise<OneResult | undefined>;

type ColumnDecorationFunction = (column: OneResult[]) => AsyncResult;

const sum: ColumnDecorationFunction =
  (column) => async (): Promise<Fraction> => {
    return column.reduce<Fraction>((acc, cell: OneResult) => {
      if (cell instanceof Fraction) {
        return acc.add(cell);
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
      if (cell instanceof Fraction) {
        if (localMax === undefined || cell.compare(localMax) > 0) {
          return cell;
        }
      }
      return localMax;
    }, undefined);
  };

const min: ColumnDecorationFunction =
  (column) => async (): Promise<Fraction | undefined> => {
    return column.reduce<Fraction | undefined>((localMin, cell: OneResult) => {
      if (cell instanceof Fraction) {
        if (localMin === undefined || cell.compare(localMin) < 0) {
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
