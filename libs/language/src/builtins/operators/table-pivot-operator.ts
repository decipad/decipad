import { BuiltinSpec } from '../interfaces';
import { Type } from '../../type';
import { Column, Value, fromJS } from '../../interpreter/Value';
import { getInstanceof } from '../../utils';

type Slice = [start: number, end: number];
type Slices = Slice[];

const uniqueSortedValuesAndSlicesFrom = (column: Column): [Column, Slices] => {
  const sorted = Array.from(column.values).sort();
  const unique: Value[] = [];
  let previous: Value | undefined;
  const groupIndexes: Slices = [];
  let currentGroupStart = 0;
  sorted.forEach((value, index) => {
    if (previous) {
      if (previous.compare(value) !== 0) {
        unique.push(value);
        groupIndexes.push([currentGroupStart, index - 1]);
        currentGroupStart = index;
      }
    } else {
      unique.push(value);
    }
    previous = value;
  });
  return [Column.fromValues(unique), groupIndexes];
};

export const pivotOperators: { [fname: string]: BuiltinSpec } = {
  pivot: {
    argCount: 2,
    functorNoAutomap: ([
      indexColumn,
      newRowsFromColumn,
      valuesFromColumn,
      aggregatorFunction,
    ]) =>
      Type.combine(
        indexColumn.isColumn(),
        newRowsFromColumn.isColumn(),
        valuesFromColumn.isColumn(),
        aggregatorFunction.isFunction()
      ),
    fnValuesNoAutomap: ([
      indexColumn,
      newRowsFromColumn,
      valuesFromColumn,
      aggregatorFunction,
    ]) => {
      const [indexValues] = uniqueSortedValuesAndSlicesFrom(
        getInstanceof(indexColumn, Column)
      );
      const [newColumnValues] = uniqueSortedValuesAndSlicesFrom(
        getInstanceof(newRowsFromColumn, Column)
      );
      valuesFromColumn;
      return fromJS(1);
    },
  },
};
