import { OneResult } from '@decipad/language';
import Fraction from '@decipad/fraction';

export type ColumnDecorationFunctionName = 'sum';

type AsyncResult = () => Promise<OneResult>;

type ColumnDecorationFunction = (column: OneResult[]) => AsyncResult;

const sum: ColumnDecorationFunction = (column) => async () => {
  return column.reduce<Fraction>((acc, cell: OneResult) => {
    if (cell instanceof Fraction) {
      return acc.add(cell);
    }
    return acc;
  }, new Fraction(0));
};

export const columnDecorationFunctions: Record<
  ColumnDecorationFunctionName,
  ColumnDecorationFunction
> = {
  sum,
};
